import { useState, useEffect, useCallback } from 'react'
import { api } from '../services/api'
import './Produtos.css'

const categorias = [
  'Construcao',
  'Eletronicos',
  'Alimentos',
  'Vestuario',
  'Ferramentas',
  'Material Eletrico',
  'Material Hidraulico',
  'Outro'
]

const vazio = {
  nome: '',
  codigo_barras: '',
  descricao: '',
  quantidade: '',
  categoria: '',
  preco: '',
  data_validade: '',
  imagem: ''
}

export default function Produtos() {
  const [lista, setLista] = useState([])
  const [form, setForm] = useState({ ...vazio })
  const [categoriaOutra, setCategoriaOutra] = useState('')
  const [editando, setEditando] = useState(null)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [carregando, setCarregando] = useState(true)
  const [lendoImagem, setLendoImagem] = useState(false)
  const [chaveImagem, setChaveImagem] = useState(0)

  const carregar = useCallback(async () => {
    setCarregando(true)
    try {
      setLista(await api('/produtos'))
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  function alterar(e) {
    const { name, value } = e.target
    setForm(anterior => ({
      ...anterior,
      [name]: value
    }))
  }

  function limpar() {
    setForm({ ...vazio })
    setCategoriaOutra('')
    setEditando(null)
    setChaveImagem(anterior => anterior + 1)
  }

  function selecionarImagem(e) {
    const arquivo = e.target.files[0]

    if (!arquivo) return

    const tipos = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!tipos.includes(arquivo.type)) {
      setErro('Selecione uma imagem JPG, PNG ou WEBP.')
      e.target.value = ''
      return
    }

    if (arquivo.size > 100 * 1024) {
      setErro('Utilize uma imagem de ate 100 KB.')
      e.target.value = ''
      return
    }

    setErro('')
    setLendoImagem(true)

    const leitor = new FileReader()

    leitor.onload = () => {
      setForm(anterior => ({
        ...anterior,
        imagem: leitor.result
      }))
      setLendoImagem(false)
    }

    leitor.onerror = () => {
      setErro('Nao foi possivel ler a imagem.')
      setLendoImagem(false)
    }

    leitor.readAsDataURL(arquivo)
  }

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    setMensagem('')
    setOcupado(true)

    const dados = {
      ...form,
      nome: form.nome.trim(),
      descricao: form.descricao.trim(),
      codigo_barras: form.codigo_barras.trim() || null,
      quantidade: Number(form.quantidade || 0),
      preco: Number(form.preco || 0),
      categoria: form.categoria === 'Outro'
        ? categoriaOutra.trim()
        : form.categoria,
      data_validade: form.data_validade || null,
      imagem: form.imagem || null
    }

    try {
      const resultado = editando === null
        ? await api('/produtos', 'POST', dados)
        : await api(`/produtos/${editando}`, 'PUT', dados)

      setMensagem(
        resultado?.mensagem ||
        'Produto atualizado com sucesso!'
      )

      limpar()
      await carregar()
    } catch (e) {
      setErro(e.message)
    } finally {
      setOcupado(false)
    }
  }

  function editar(produto) {
    setErro('')
    setMensagem('')
    setEditando(produto.id)

    const categoriaConhecida =
      categorias.includes(produto.categoria)

    setCategoriaOutra(
      categoriaConhecida ? '' : produto.categoria || ''
    )

    setForm({
      nome: produto.nome || '',
      codigo_barras: produto.codigo_barras || '',
      descricao: produto.descricao || '',
      quantidade: produto.quantidade ?? '',
      categoria: categoriaConhecida
        ? produto.categoria
        : 'Outro',
      preco: produto.preco ?? '',
      data_validade: produto.data_validade || '',
      imagem: produto.imagem || ''
    })

    setChaveImagem(anterior => anterior + 1)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  async function excluir(produto) {
    if (!window.confirm(
      `Excluir o produto "${produto.nome}" e seus vinculos?`
    )) return

    setErro('')
    setMensagem('')
    setOcupado(true)

    try {
      const resultado = await api(
        `/produtos/${produto.id}`,
        'DELETE'
      )

      setMensagem(
        resultado?.mensagem ||
        'Produto excluido com sucesso!'
      )

      if (editando === produto.id) limpar()

      await carregar()
    } catch (e) {
      setErro(e.message)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <div className="modulo-produtos">
      <h3>
        {editando === null
          ? 'Cadastro de Produto'
          : `Editar Produto - ID ${editando}`}
      </h3>

      {mensagem && (
        <div className="aviso-sucesso" role="status">
          {mensagem}
        </div>
      )}

      {erro && (
        <div className="aviso-erro" role="alert">
          {erro}
        </div>
      )}

      <form onSubmit={salvar}>
        <fieldset
          disabled={ocupado || lendoImagem}
          className="form-grid"
        >
          <label>
            Nome do produto *
            <input
              name="nome"
              value={form.nome}
              onChange={alterar}
              placeholder="Insira o nome do produto"
              required
            />
          </label>

          <label>
            Codigo de barras
            <input
              name="codigo_barras"
              value={form.codigo_barras}
              onChange={alterar}
              inputMode="numeric"
              pattern="[0-9]+"
              placeholder="Insira o codigo de barras"
            />
          </label>

          <label className="campo-largo">
            Descricao *
            <textarea
              name="descricao"
              value={form.descricao}
              onChange={alterar}
              rows="3"
              placeholder="Descreva brevemente o produto"
              required
            />
          </label>

          <label>
            Quantidade em estoque
            <input
              name="quantidade"
              type="number"
              min="0"
              step="1"
              value={form.quantidade}
              onChange={alterar}
              placeholder="0"
            />
          </label>

          <label>
            Categoria *
            <select
              name="categoria"
              value={form.categoria}
              onChange={alterar}
              required
            >
              <option value="">Selecione</option>
              {categorias.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          {form.categoria === 'Outro' && (
            <label className="campo-largo">
              Especifique a categoria *
              <input
                value={categoriaOutra}
                onChange={e => setCategoriaOutra(e.target.value)}
                required
              />
            </label>
          )}

          <label>
            Preco (R$)
            <input
              name="preco"
              type="number"
              min="0"
              step="0.01"
              value={form.preco}
              onChange={alterar}
              placeholder="0.00"
            />
          </label>

          <label>
            Data de validade
            <input
              name="data_validade"
              type="date"
              value={form.data_validade}
              onChange={alterar}
            />
          </label>

          <label className="campo-largo">
            Imagem do produto - opcional
            <input
              key={chaveImagem}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={selecionarImagem}
            />
            <small>JPG, PNG ou WEBP - ate 100 KB.</small>
          </label>

          {form.imagem && (
            <div className="campo-largo">
              <img
                className="imagem-produto"
                src={form.imagem}
                alt="Imagem do produto"
              />
              <button
                type="button"
                className="btn secundario"
                onClick={() => {
                  setForm(anterior => ({
                    ...anterior,
                    imagem: ''
                  }))
                  setChaveImagem(anterior => anterior + 1)
                }}
              >
                Remover imagem
              </button>
            </div>
          )}

          <div className="acoes campo-largo">
            <button type="submit" className="btn primario">
              {ocupado
                ? 'Processando...'
                : editando === null
                  ? 'Salvar produto'
                  : 'Salvar alteracoes'}
            </button>

            <button
              type="button"
              className="btn secundario"
              onClick={limpar}
            >
              {editando === null ? 'Limpar' : 'Cancelar'}
            </button>
          </div>
        </fieldset>
      </form>

      <div className="titulo-lista">
        <h3>Produtos cadastrados ({lista.length})</h3>

        <button
          className="btn secundario"
          disabled={ocupado || carregando}
          onClick={carregar}
        >
          Atualizar lista
        </button>
      </div>

      {carregando ? (
        <p role="status">Consultando produtos...</p>
      ) : (
        <div className="tabela-scroll">
<div
  className="resumo-financeiro-estoque"
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '12px',
    margin: '18px 0'
  }}
>
  <div style={{
    background: '#eff6ff',
    border: '1px solid #bfdbfe',
    borderRadius: '8px',
    padding: '16px'
  }}>
    <small>Produtos distintos</small>
    <strong style={{
      display: 'block',
      fontSize: '25px',
      color: '#245d83',
      marginTop: '8px'
    }}>
      {lista.length}
    </strong>
  </div>

  <div style={{
    background: '#eff6ff',
    border: '1px solid #bfdbfe',
    borderRadius: '8px',
    padding: '16px'
  }}>
    <small>Unidades em estoque</small>
    <strong style={{
      display: 'block',
      fontSize: '25px',
      color: '#245d83',
      marginTop: '8px'
    }}>
      {lista.reduce(
        (total, p) => total + Number(p.quantidade ?? 0),
        0
      ).toLocaleString('pt-BR')}
    </strong>
  </div>

  <div style={{
    background: '#f0fdf4',
    border: '1px solid #86efac',
    borderRadius: '8px',
    padding: '16px'
  }}>
    <small>Valor total do estoque</small>
    <strong style={{
      display: 'block',
      fontSize: '25px',
      color: '#166534',
      marginTop: '8px'
    }}>
      {(lista.reduce(
        (total, p) => total + Math.round(
          Number(p.quantidade ?? 0) *
          Number(p.preco ?? 0) * 100
        ),
        0
      ) / 100).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      })}
    </strong>
  </div>
</div>

          <table className="tabela-dados">
            <thead>
              <tr>
                <th>ID</th>
                <th>Produto</th>
                <th>Codigo de barras</th>
                <th>Categoria</th>
                <th>Quantidade</th>
                <th>Preco</th>
                <th>Valor total</th>
<th>Acoes</th>
              </tr>
            </thead>

            <tbody>
              {lista.length === 0 && (
                <tr>
                  <td colSpan="8">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              )}

              {lista.map(p => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.nome}</td>
                  <td>{p.codigo_barras || '-'}</td>
                  <td>{p.categoria}</td>
                  <td>{p.quantidade}</td>
                  <td>
                    {Number(p.preco ?? 0).toLocaleString(
                      'pt-BR',
                      { style: 'currency', currency: 'BRL' }
                    )}
                  </td>
                  <td style={{
  fontWeight: 'bold',
  color: '#166534',
  whiteSpace: 'nowrap'
}}>
  {(Math.round(
    Number(p.quantidade ?? 0) *
    Number(p.preco ?? 0) * 100
  ) / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  })}
</td>
<td>
                    <div className="acoes">
                      <button
                        className="btn editar"
                        disabled={ocupado || lendoImagem}
                        onClick={() => editar(p)}
                      >
                        Editar
                      </button>

                      <button
                        className="btn excluir"
                        disabled={ocupado || lendoImagem}
                        onClick={() => excluir(p)}
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
