import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import VCEOperacoes from './VCEOperacoes.jsx'
import './VCE.css'

const moeda = valor => valor == null ? 'Não informado' :
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor / 100)
const dataHora = valor => valor ? new Date(valor).toLocaleString('pt-BR') : '—'
const tipo = valor => ({ ENTRADA: 'Entrada', TRANSFERENCIA: 'Transferência', DEVOLUCAO: 'Devolução' })[valor] || valor
const inicial = { lista: [], locais: [], responsaveis: [], erro: '', carregado: false }

const normalizarBusca = valor => String(valor ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').trim()
const filtrarFerramentas = (lista, busca) => {
  const termo = normalizarBusca(busca)
  return lista.filter(f => [f.codigo_patrimonial, f.ferramenta, f.localizacao, f.responsavel,
    f.marca, f.modelo, f.numero_serie, f.categoria].some(v => normalizarBusca(v).includes(termo)))
}
const selecionarVisivel = (lista, selecionado, busca) => {
  if (lista.some(f => f.ferramenta_id === selecionado)) return selecionado
  return selecionado === null && !normalizarBusca(busca) ? lista[0]?.ferramenta_id ?? null : null
}

export default function VCE() {
  const [ciclo, setCiclo] = useState(0)
  const [painel, setPainel] = useState(inicial)
  const [selecionado, setSelecionado] = useState(null)
  const [detalhe, setDetalhe] = useState(null)
  const [busca, setBusca] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [operando, setOperando] = useState(false)

  useEffect(() => {
    let ativo = true
    Promise.all([api('/ferramentas'), api('/vce/locais'), api('/vce/responsaveis')])
      .then(async ([lista, locais, responsaveis]) => {
        const enriquecida = await Promise.all(lista.map(async f => {
          const bem = await api(`/ferramentas/${f.ferramenta_id}`)
          return { ...f, marca: bem.marca, modelo: bem.modelo, numero_serie: bem.numero_serie, categoria: bem.categoria }
        }))
        if (ativo) setPainel({ lista: enriquecida, locais, responsaveis, erro: '', carregado: true })
      })
      .catch(e => {
        if (ativo) setPainel({ ...inicial, erro: e.message, carregado: true })
      })
    return () => { ativo = false }
  }, [ciclo])

  const filtrados = filtrarFerramentas(painel.lista, busca)
  const id = selecionarVisivel(filtrados, selecionado, busca)

  useEffect(() => {
    if (id === null) return
    let ativo = true
    Promise.all([api(`/ferramentas/${id}`), api(`/ferramentas/${id}/localizacao`), api(`/ferramentas/${id}/movimentacoes`)])
      .then(([bem, local, historico]) => {
        if (ativo) setDetalhe({ id, ciclo, bem, local, historico, erro: '' })
      })
      .catch(e => {
        if (ativo) setDetalhe({ id, ciclo, erro: e.message })
      })
    return () => { ativo = false }
  }, [id, ciclo])

  const atual = detalhe?.id === id && detalhe?.ciclo === ciclo ? detalhe : null
  const alterarBusca = evento => {
    setBusca(evento.target.value)
    setSelecionado(-1)
    setDetalhe(null)
  }
  const localNome = valor => valor == null ? '—' : painel.locais.find(l => l.id === valor)?.nome ?? `ID ${valor}`
  const respNome = valor => valor == null ? '—' : painel.responsaveis.find(r => r.id === valor)?.nome ?? `ID ${valor}`
  const atualizar = () => {
    setPainel(inicial)
    setDetalhe(null)
    setCiclo(v => v + 1)
  }

  return (
    <div className="vce-modulo">
      <header className="vce-cabecalho">
        <div><span>PROJETO INTEGRADOR • FASE 3</span><h3>VCE — Velos Controle de Estoque</h3><p>Rastreabilidade de ferramentas e equipamentos</p></div>
        <button type="button" disabled={operando} onClick={atualizar}>Atualizar dados</button>
      </header>
      <p className="vce-nota">Ambiente acadêmico demonstrativo. Consulta e operações patrimoniais. Utilize somente dados fictícios.</p>
      {mensagem && <p className="vce-sucesso" role="status">{mensagem}</p>}
      {!painel.carregado ? <p role="status">Carregando dados do VCE...</p> : painel.erro ?
        <p role="alert" className="vce-erro">{painel.erro}</p> : <>
        <div className="vce-indicadores">
          {[
            ['Ferramentas', painel.lista.length],
            ['No almoxarifado', painel.lista.filter(f => f.tipo_local === 'ALMOXARIFADO').length],
            ['Nas obras', painel.lista.filter(f => f.tipo_local === 'OBRA').length],
            ['Outros locais', painel.lista.filter(f => f.tipo_local === 'OUTRO').length]
          ].map(([rotulo, valor]) => <div key={rotulo}><span>{rotulo}</span><strong>{valor}</strong></div>)}
        </div>
        <section className="vce-bloco">
          <h4>Ferramentas e custódia atual</h4>
          <label htmlFor="vce-busca">Buscar patrimônio, ferramenta, marca, modelo, série, categoria, local ou responsável</label>
          <input id="vce-busca" value={busca} disabled={operando} onChange={alterarBusca} placeholder="Ex.: VEL-0001, Makita" />
          <div className="vce-tabela"><table><thead><tr><th>Patrimônio</th><th>Ferramenta</th><th>Localização</th><th>Responsável</th><th>Consulta</th></tr></thead>
            <tbody>{filtrados.map(f => <tr key={f.ferramenta_id}><td>{f.codigo_patrimonial}</td><td>{f.ferramenta}</td><td>{f.localizacao}</td><td>{f.responsavel}</td><td><button type="button" aria-pressed={id === f.ferramenta_id} disabled={operando} onClick={() => setSelecionado(f.ferramenta_id)}>Detalhes</button></td></tr>)}</tbody>
          </table></div>
          {filtrados.length === 0 && <p>Nenhuma ferramenta encontrada.</p>}
          {filtrados.length > 0 && id === null && <p role="status">Clique em Detalhes para selecionar a ferramenta antes de movimentar.</p>}
        </section>
        {id !== null && <section className="vce-bloco">
          <h4>Ficha patrimonial</h4>
          {!atual ? <p role="status">Carregando ficha...</p> : atual.erro ? <p role="alert" className="vce-erro">{atual.erro}</p> : <>
            <h5>{atual.bem.codigo_patrimonial} — {atual.bem.nome}</h5>
            <dl className="vce-ficha">
              {[
                ['Marca / modelo', [atual.bem.marca, atual.bem.modelo].filter(Boolean).join(' / ') || '—'],
                ['Número de série', atual.bem.numero_serie || '—'],
                ['Categoria', atual.bem.categoria],
                ['Data de aquisição', atual.bem.data_aquisicao || '—'],
                ['Valor de aquisição', moeda(atual.bem.valor_aquisicao_centavos)],
                ['Fornecedor', atual.bem.fornecedor_nome || '—'],
                ['Nota fiscal', atual.bem.nota_fiscal || '—'],
                ['Localização atual', atual.local.localizacao],
                ['Responsável atual', atual.local.responsavel],
                ['Última movimentação', tipo(atual.local.ultima_movimentacao)],
                ['Data e hora local', dataHora(atual.local.data_hora)]
              ].map(([rotulo, valor]) => <div key={rotulo}><dt>{rotulo}</dt><dd>{valor}</dd></div>)}
            </dl>
            <h4>Histórico de movimentações</h4>
            <div className="vce-tabela"><table><thead><tr><th>ID</th><th>Tipo</th><th>Origem / responsável</th><th>Destino / responsável</th><th>Data e hora local</th><th>Observação</th></tr></thead>
              <tbody>{atual.historico.map(m => <tr key={m.id}><td>{m.id}</td><td>{tipo(m.tipo)}</td><td>{localNome(m.local_origem_id)}<br />{respNome(m.responsavel_origem_id)}</td><td>{localNome(m.local_destino_id)}<br />{respNome(m.responsavel_destino_id)}</td><td>{dataHora(m.data_hora)}</td><td>{m.observacao || '—'}</td></tr>)}</tbody>
            </table></div>
          </>}
        </section>}
        <VCEOperacoes locais={painel.locais} responsaveis={painel.responsaveis} atual={atual}
          onInicio={() => { setMensagem(''); setOperando(true) }}
          onFim={() => setOperando(false)}
          onSucesso={(texto, ferramentaId) => {
            setMensagem(texto)
            if (ferramentaId != null) setSelecionado(ferramentaId)
            atualizar()
          }} />
        <section className="vce-bloco"><h4>Cadastros auxiliares</h4><div className="vce-aux">
          <div><h5>Locais e obras ({painel.locais.length})</h5><ul>{painel.locais.map(l => <li key={l.id}>{l.codigo} — {l.nome} ({l.ativo ? 'Ativo' : 'Inativo'})</li>)}</ul></div>
          <div><h5>Responsáveis ({painel.responsaveis.length})</h5><ul>{painel.responsaveis.map(r => <li key={r.id}>{r.codigo} — {r.nome} ({r.ativo ? 'Ativo' : 'Inativo'})</li>)}</ul></div>
        </div></section>
      </>}
    </div>
  )
}
