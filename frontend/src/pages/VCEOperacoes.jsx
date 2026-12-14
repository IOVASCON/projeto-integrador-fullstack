import { useRef, useState } from 'react'
import { api } from '../services/api.js'

const campo = (dados, nome) => String(dados.get(nome) ?? '').trim()
const opcional = (dados, nome) => campo(dados, nome) || null
const codigo = { required: true, maxLength: 40, pattern: '[A-Za-z0-9_\\-]+' }

function centavos(texto) {
  if (!texto) return null
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(texto)) {
    throw new Error('Informe o valor em reais, sem separador de milhares (ex.: 1500,00).')
  }
  const [inteiro, decimal = ''] = texto.split(/[.,]/)
  const total = BigInt(inteiro) * 100n + BigInt(decimal.padEnd(2, '0'))
  if (total > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Valor de aquisição muito alto.')
  return Number(total)
}

function Destino({ locais, responsaveis, prefixo }) {
  return <>
    <label htmlFor={`${prefixo}-local`}>Local de destino *</label>
    <select id={`${prefixo}-local`} name="local_destino_id" required defaultValue="">
      <option value="" disabled>Selecione o local</option>
      {locais.map(l => <option key={l.id} value={l.id}>{l.codigo} — {l.nome}</option>)}
    </select>
    <label htmlFor={`${prefixo}-resp`}>Responsável pela guarda *</label>
    <select id={`${prefixo}-resp`} name="responsavel_destino_id" required defaultValue="">
      <option value="" disabled>Selecione o responsável</option>
      {responsaveis.map(r => <option key={r.id} value={r.id}>{r.codigo} — {r.nome}</option>)}
    </select>
  </>
}

export default function VCEOperacoes({ locais, responsaveis, atual, onSucesso, onInicio, onFim }) {
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')
  const trava = useRef(false)
  const locaisAtivos = locais.filter(l => l.ativo === 1)
  const pessoasAtivas = responsaveis.filter(r => r.ativo === 1)
  const pronto = locaisAtivos.length > 0 && pessoasAtivas.length > 0
  const custodia = atual && !atual.erro ? atual.local : null

  async function executar(evento, operacao) {
    evento.preventDefault()
    if (trava.current) return
    const form = evento.currentTarget
    const dados = new FormData(form)
    trava.current = true
    setOcupado(true)
    setErro('')
    onInicio()
    try {
      const [mensagem, id] = await operacao(dados)
      form.reset()
      onSucesso(mensagem, id)
    } catch (e) {
      setErro(`${e.message} Confira os dados ou atualize a consulta antes de tentar novamente.`)
    } finally {
      trava.current = false
      setOcupado(false)
      onFim()
    }
  }

  const destino = dados => ({
    local_destino_id: Number(campo(dados, 'local_destino_id')),
    responsavel_destino_id: Number(campo(dados, 'responsavel_destino_id')),
    observacao: opcional(dados, 'observacao')
  })

  const novoLocal = async dados => {
    const r = await api('/vce/locais', 'POST', { codigo: campo(dados, 'codigo'), nome: campo(dados, 'nome'), tipo: campo(dados, 'tipo') })
    return [`Local cadastrado: ${r.nome}.`]
  }
  const novoResponsavel = async dados => {
    const r = await api('/vce/responsaveis', 'POST', { codigo: campo(dados, 'codigo'), nome: campo(dados, 'nome') })
    return [`Responsável cadastrado: ${r.nome}.`]
  }
  const novaFerramenta = async dados => {
    const r = await api('/ferramentas', 'POST', {
      codigo_patrimonial: campo(dados, 'codigo_patrimonial'), nome: campo(dados, 'nome'), categoria: campo(dados, 'categoria'),
      marca: opcional(dados, 'marca'), modelo: opcional(dados, 'modelo'), numero_serie: opcional(dados, 'numero_serie'),
      data_aquisicao: opcional(dados, 'data_aquisicao'), valor_aquisicao_centavos: centavos(campo(dados, 'valor')),
      fornecedor_nome: opcional(dados, 'fornecedor_nome'), nota_fiscal: opcional(dados, 'nota_fiscal'), ...destino(dados)
    })
    return [`Ferramenta ${r.ferramenta.codigo_patrimonial} cadastrada com entrada inicial.`, r.ferramenta.id]
  }
  const mover = async dados => {
    if (!custodia) throw new Error('Consulte a localização antes de movimentar.')
    const d = destino(dados)
    const tipo = campo(dados, 'tipo')
    const local = locaisAtivos.find(l => l.id === d.local_destino_id)
    if (tipo === 'DEVOLUCAO' && local?.tipo !== 'ALMOXARIFADO') throw new Error('A devolução deve ser destinada a um almoxarifado.')
    if (custodia.local_id === d.local_destino_id && custodia.responsavel_id === d.responsavel_destino_id) throw new Error('Não houve mudança de custódia.')
    const r = await api(`/ferramentas/${custodia.ferramenta_id}/movimentacoes`, 'POST', {
      tipo, movimentacao_anterior_id: custodia.movimentacao_id, ...d
    })
    return [`Movimentação ${r.movimentacao_id} registrada. Destino: ${r.localizacao}.`, r.ferramenta_id]
  }

  return <section className="vce-bloco vce-operacoes">
    <h4>Operações patrimoniais</h4>
    <p>Cadastros e movimentações são registrados na API. Utilize somente dados demonstrativos.</p>
    {erro && <p className="vce-erro" role="alert">{erro}</p>}
    {ocupado && <p role="status">Registrando operação...</p>}
    <div className="vce-op-grid">
      <details className="vce-op-item">
        <summary>Cadastrar local ou obra</summary>
        <form onSubmit={e => executar(e, novoLocal)}>
          <fieldset disabled={ocupado}>
            <label>Código *<input name="codigo" {...codigo} placeholder="OBR-02" /></label>
            <label>Nome *<input name="nome" required maxLength={160} /></label>
            <label>Tipo *<select name="tipo" required defaultValue=""><option value="" disabled>Selecione</option><option value="ALMOXARIFADO">Almoxarifado</option><option value="OBRA">Obra</option><option value="OUTRO">Outro</option></select></label>
            <button type="submit">Cadastrar local</button>
          </fieldset>
        </form>
      </details>
      <details className="vce-op-item">
        <summary>Cadastrar responsável</summary>
        <form onSubmit={e => executar(e, novoResponsavel)}>
          <fieldset disabled={ocupado}>
            <label>Código *<input name="codigo" {...codigo} placeholder="RESP-03" /></label>
            <label>Nome *<input name="nome" required maxLength={160} /></label>
            <button type="submit">Cadastrar responsável</button>
          </fieldset>
        </form>
      </details>
    </div>
    {!pronto && <p role="status">Cadastre pelo menos um local e um responsável ativos para registrar ferramentas.</p>}
    <details className="vce-op-item">
      <summary>Cadastrar ferramenta e primeira entrada</summary>
      <form onSubmit={e => executar(e, novaFerramenta)}>
        <fieldset disabled={ocupado || !pronto}>
          <div className="vce-op-grid">
            <label>Patrimônio *<input name="codigo_patrimonial" {...codigo} placeholder="VEL-0002" /></label>
            <label>Nome da ferramenta *<input name="nome" required maxLength={160} /></label>
            <label>Categoria *<input name="categoria" required maxLength={100} /></label>
            <label>Marca<input name="marca" maxLength={160} /></label>
            <label>Modelo<input name="modelo" maxLength={160} /></label>
            <label>Número de série<input name="numero_serie" maxLength={160} /></label>
            <label>Data de aquisição<input type="date" name="data_aquisicao" /></label>
            <label>Valor de aquisição (R$)<input name="valor" inputMode="decimal" maxLength={18} placeholder="850,00 ou deixe vazio" /></label>
            <label>Fornecedor<input name="fornecedor_nome" maxLength={160} /></label>
            <label>Nota fiscal<input name="nota_fiscal" maxLength={160} /></label>
          </div>
          <Destino locais={locaisAtivos} responsaveis={pessoasAtivas} prefixo="vce-entrada" />
          <label>Observação<textarea name="observacao" maxLength={1000} rows={2} /></label>
          <button type="submit">Registrar ferramenta e entrada</button>
        </fieldset>
      </form>
    </details>
    <details className="vce-op-item">
      <summary>Transferir ou devolver ferramenta selecionada</summary>
      {!custodia ? <p>Selecione uma ferramenta e aguarde a ficha patrimonial.</p> : <>
        <p><strong>{custodia.codigo_patrimonial} — {custodia.ferramenta}</strong><br />Origem: {custodia.localizacao} / {custodia.responsavel}<br />Movimentação de referência: {custodia.movimentacao_id}</p>
        <form key={`${custodia.ferramenta_id}-${custodia.movimentacao_id}`} onSubmit={e => executar(e, mover)}>
          <fieldset disabled={ocupado || !pronto}>
            <label>Tipo *<select name="tipo" defaultValue="TRANSFERENCIA"><option value="TRANSFERENCIA">Transferência</option><option value="DEVOLUCAO">Devolução ao almoxarifado</option></select></label>
            <Destino locais={locaisAtivos} responsaveis={pessoasAtivas} prefixo="vce-mover" />
            <label>Observação<textarea name="observacao" maxLength={1000} rows={2} /></label>
            <button type="submit">Confirmar movimentação</button>
          </fieldset>
        </form>
      </>}
    </details>
  </section>
}
