import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import './Produtos.css'
import './Associacoes.css'

async function buscarDados() {
  const [produtos, fornecedores, associacoes] =
    await Promise.all([
      api('/produtos'),
      api('/fornecedores'),
      api('/associacoes')
    ])

  return { produtos, fornecedores, associacoes }
}

export default function Associacoes() {
  const [dados, setDados] = useState({
    produtos: [],
    fornecedores: [],
    associacoes: []
  })

  const [produtoId, setProdutoId] = useState('')
  const [fornecedorId, setFornecedorId] = useState('')
  const [consultaId, setConsultaId] = useState('')
  const [ocupado, setOcupado] = useState(true)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true

    buscarDados()
      .then(resultado => {
        if (ativo) setDados(resultado)
      })
      .catch(e => {
        if (ativo) setErro(e.message)
      })
      .finally(() => {
        if (ativo) setOcupado(false)
      })

    return () => {
      ativo = false
    }
  }, [])

  const produto = dados.produtos.find(
    p => String(p.id) === produtoId
  )

  const fornecedor = dados.fornecedores.find(
    f => String(f.id) === fornecedorId
  )

  const fornecedoresDoProduto =
    dados.associacoes.filter(
      a => String(a.produto_id) === produtoId
    )

  const produtosDoFornecedor =
    dados.associacoes.filter(
      a => String(a.fornecedor_id) === consultaId
    )

  async function atualizar() {
    setOcupado(true)
    setErro('')
    setMensagem('')

    try {
      setDados(await buscarDados())
    } catch (e) {
      setErro(e.message)
    } finally {
      setOcupado(false)
    }
  }

  async function associar(evento) {
    evento.preventDefault()

    setErro('')
    setMensagem('')

    if (!produto || !fornecedor) {
      setErro('Selecione um produto e um fornecedor.')
      return
    }

    setOcupado(true)

    try {
      const resposta = await api(
        '/associacoes',
        'POST',
        {
          produto_id: Number(produtoId),
          fornecedor_id: Number(fornecedorId)
        }
      )

      setMensagem(
        resposta.mensagem ||
        'Fornecedor associado com sucesso ao produto!'
      )

      setDados(await buscarDados())

    } catch (e) {
      setErro(e.message)
    } finally {
      setOcupado(false)
    }
  }

  async function desassociar(a) {
    const confirmado = window.confirm(
      `Desassociar "${a.fornecedor}" do produto "${a.produto}"?`
    )

    if (!confirmado) return

    setOcupado(true)
    setErro('')
    setMensagem('')

    try {
      const resposta = await api(
        `/associacoes/${a.produto_id}/${a.fornecedor_id}`,
        'DELETE'
      )

      setMensagem(
        resposta.mensagem ||
        'Fornecedor desassociado com sucesso!'
      )

      setDados(await buscarDados())

    } catch (e) {
      setErro(e.message)
    } finally {
      setOcupado(false)
    }
  }

  function moeda(valor) {
    return Number(valor ?? 0).toLocaleString(
      'pt-BR',
      {
        style: 'currency',
        currency: 'BRL'
      }
    )
  }

  return (
    <div className="modulo-associacoes">

      <div className="associacao-topo">
        <h3>Associação Produto / Fornecedor</h3>

        <button
          type="button"
          className="btn"
          disabled={ocupado}
          onClick={atualizar}
        >
          Atualizar dados
        </button>
      </div>

      {mensagem && (
        <div className="associacao-sucesso" role="status">
          {mensagem}
        </div>
      )}

      {erro && (
        <div className="associacao-erro" role="alert">
          {erro}
        </div>
      )}

      {ocupado && (
        <p role="status">Processando...</p>
      )}

      <div className="associacao-resumo">

        <div>
          <small>Produtos cadastrados</small>
          <strong>{dados.produtos.length}</strong>
        </div>

        <div>
          <small>Fornecedores cadastrados</small>
          <strong>{dados.fornecedores.length}</strong>
        </div>

        <div>
          <small>Associações existentes</small>
          <strong>{dados.associacoes.length}</strong>
        </div>

      </div>

      <form
        className="associacao-form"
        onSubmit={associar}
      >
        <label htmlFor="produto-associacao">
          Selecione um produto *
        </label>

        <select
          id="produto-associacao"
          required
          disabled={ocupado}
          value={produtoId}
          onChange={e => {
            setProdutoId(e.target.value)
            setFornecedorId('')
            setMensagem('')
            setErro('')
          }}
        >
          <option value="">Selecione um produto</option>

          {dados.produtos.map(p => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </select>

        {produto && (
          <div className="associacao-detalhes">
            <h4>Detalhes do produto</h4>

            <p><strong>ID:</strong> {produto.id}</p>

            <p>
              <strong>Produto:</strong> {produto.nome}
            </p>

            <p>
              <strong>Código de barras:</strong>{' '}
              {produto.codigo_barras || '-'}
            </p>

            <p>
              <strong>Descrição:</strong>{' '}
              {produto.descricao}
            </p>

            <p>
              <strong>Categoria:</strong>{' '}
              {produto.categoria}
            </p>

            <p>
              <strong>Quantidade:</strong>{' '}
              {produto.quantidade}
            </p>

            <p>
              <strong>Preço unitário:</strong>{' '}
              {moeda(produto.preco)}
            </p>

            <p>
              <strong>Valor em estoque:</strong>{' '}
              {moeda(
                Number(produto.quantidade ?? 0) *
                Number(produto.preco ?? 0)
              )}
            </p>

            <p>
              <strong>Data de validade:</strong>{' '}
              {produto.data_validade || 'Não informada'}
            </p>
          </div>
        )}

        <label htmlFor="fornecedor-associacao">
          Selecione um fornecedor *
        </label>

        <select
          id="fornecedor-associacao"
          required
          disabled={ocupado || !produto}
          value={fornecedorId}
          onChange={e =>
            setFornecedorId(e.target.value)
          }
        >
          <option value="">
            Selecione um fornecedor
          </option>

          {dados.fornecedores.map(f => (
            <option key={f.id} value={f.id}>
              {f.nome_empresa} - {f.cnpj}
            </option>
          ))}
        </select>

        <div>
          <button
            type="submit"
            className="associacao-salvar"
            disabled={
              ocupado || !produto || !fornecedor
            }
          >
            Associar Fornecedor
          </button>
        </div>
      </form>

      <h3>
        Fornecedores associados
        ({fornecedoresDoProduto.length})
      </h3>

      <div className="tabela-scroll">
        <table className="tabela-dados">
          <thead>
            <tr>
              <th>ID</th>
              <th>Fornecedor</th>
              <th>CNPJ</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            {fornecedoresDoProduto.length === 0 && (
              <tr>
                <td colSpan="4">
                  {produto
                    ? 'Nenhum fornecedor associado.'
                    : 'Selecione um produto.'}
                </td>
              </tr>
            )}

            {fornecedoresDoProduto.map(a => (
              <tr key={
                `${a.produto_id}-${a.fornecedor_id}`
              }>
                <td>{a.fornecedor_id}</td>
                <td>{a.fornecedor}</td>
                <td>{a.cnpj}</td>
                <td>
                  <button
                    type="button"
                    className="btn excluir"
                    disabled={ocupado}
                    onClick={() => desassociar(a)}
                  >
                    Desassociar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="associacao-consulta">

        <h3>Consulta inversa</h3>

        <p>Consultar produtos por fornecedor.</p>

        <label htmlFor="consulta-fornecedor">
          Selecione um fornecedor
        </label>

        <select
          id="consulta-fornecedor"
          disabled={ocupado}
          value={consultaId}
          onChange={e =>
            setConsultaId(e.target.value)
          }
        >
          <option value="">
            Selecione um fornecedor
          </option>

          {dados.fornecedores.map(f => (
            <option key={f.id} value={f.id}>
              {f.nome_empresa}
            </option>
          ))}
        </select>

        <h4>
          Produtos vinculados
          ({produtosDoFornecedor.length})
        </h4>

        <div className="tabela-scroll">
          <table className="tabela-dados">
            <thead>
              <tr>
                <th>ID</th>
                <th>Produto</th>
              </tr>
            </thead>

            <tbody>
              {produtosDoFornecedor.length === 0 && (
                <tr>
                  <td colSpan="2">
                    {consultaId
                      ? 'Nenhum produto associado.'
                      : 'Selecione um fornecedor.'}
                  </td>
                </tr>
              )}

              {produtosDoFornecedor.map(a => (
                <tr key={
                  `${a.produto_id}-${a.fornecedor_id}`
                }>
                  <td>{a.produto_id}</td>
                  <td>{a.produto}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  )
}
