import { useEffect, useState } from 'react'
import { api } from '../services/api'
import './Produtos.css'
import './Fornecedores.css'

const vazio = {
  nome_empresa: '',
  cnpj: '',
  endereco: '',
  telefone: '',
  email: '',
  contato_principal: ''
}

const campos = [
  ['nome_empresa', 'Nome da empresa', 'text'],
  ['cnpj', 'CNPJ', 'text'],
  ['endereco', 'Endereco', 'text'],
  ['telefone', 'Telefone', 'tel'],
  ['email', 'E-mail', 'email'],
  ['contato_principal', 'Contato principal', 'text']
]

export default function Fornecedores() {
  const [lista, setLista] = useState([])
  const [form, setForm] = useState({ ...vazio })
  const [id, setId] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [carregando, setCarregando] = useState(true)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true

    api('/fornecedores')
      .then(dados => {
        if (ativo) setLista(dados)
      })
      .catch(e => {
        if (ativo) setErro(e.message)
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => { ativo = false }
  }, [])

  async function carregar() {
    setCarregando(true)
    try {
      setLista(await api('/fornecedores'))
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando(false)
    }
  }

  function limpar() {
    setForm({ ...vazio })
    setId(null)
    setErro('')
    setMensagem('')
  }

  function alterar(e) {
    const { name, value } = e.target
    setForm(anterior => ({
      ...anterior,
      [name]: value
    }))
  }

  function editar(f) {
    setId(f.id)
    setForm(Object.fromEntries(
      campos.map(([nome]) => [
        nome, f[nome] ?? ''
      ])
    ))
    setErro('')
    setMensagem('')
  }

  async function salvar(e) {
    e.preventDefault()
    setOcupado(true)
    setErro('')
    setMensagem('')

    try {
      const dados = Object.fromEntries(
        Object.entries(form).map(
          ([chave, valor]) => [chave, valor.trim()]
        )
      )

      if (id !== null) {
        await api(
          `/fornecedores/${id}`,
          'PUT',
          dados
        )
      } else {
        await api(
          '/fornecedores',
          'POST',
          dados
        )
      }

      setMensagem(
        id !== null
          ? 'Fornecedor atualizado com sucesso!'
          : 'Fornecedor cadastrado com sucesso!'
      )

      setId(null)
      setForm({ ...vazio })
      await carregar()

    } catch (e) {
      setErro(e.message)
    } finally {
      setOcupado(false)
    }
  }

  async function excluir(f) {
    if (!window.confirm(
      `Excluir o fornecedor "${f.nome_empresa}" e seus vinculos?`
    )) return

    setOcupado(true)
    setErro('')
    setMensagem('')

    try {
      await api(
        `/fornecedores/${f.id}`,
        'DELETE'
      )

      if (id === f.id) {
        setId(null)
        setForm({ ...vazio })
      }

      setMensagem(
        'Fornecedor excluido com sucesso!'
      )

      await carregar()

    } catch (e) {
      setErro(e.message)
    } finally {
      setOcupado(false)
    }
  }

  const bloqueado = ocupado || carregando

  return (
    <div className="modulo-fornecedores">

      <h3>
        {id !== null
          ? `Editar Fornecedor - ID ${id}`
          : 'Cadastro de Fornecedor'}
      </h3>

      {mensagem && (
        <div className="fornecedor-sucesso" role="status">
          {mensagem}
        </div>
      )}

      {erro && (
        <div className="fornecedor-erro" role="alert">
          {erro}
        </div>
      )}

      <form onSubmit={salvar}>
        <fieldset
          className="fornecedor-form"
          disabled={bloqueado}
        >
          <div className="form-grid">
            {campos.map(([nome, titulo, tipo]) => (
              <label key={nome}>
                {titulo} *
                <input
                  name={nome}
                  type={tipo}
                  value={form[nome]}
                  onChange={alterar}
                  placeholder={`Informe ${titulo.toLowerCase()}`}
                  required
                />
              </label>
            ))}

            <div className="acoes">
              <button
                type="submit"
                className="btn fornecedor-salvar"
              >
                {id !== null
                  ? 'Salvar alteracoes'
                  : 'Salvar fornecedor'}
              </button>

              <button
                type="button"
                className="btn"
                onClick={limpar}
              >
                {id !== null ? 'Cancelar' : 'Limpar'}
              </button>
            </div>
          </div>
        </fieldset>
      </form>

      <div className="fornecedor-lista-topo">
        <h3>
          Fornecedores cadastrados ({lista.length})
        </h3>

        <button
          className="btn"
          disabled={bloqueado}
          onClick={() => {
            setErro('')
            setMensagem('')
            carregar()
          }}
        >
          Atualizar lista
        </button>
      </div>

      {carregando ? (
        <p>Carregando fornecedores...</p>
      ) : (
        <div className="tabela-scroll">
          <table className="tabela-dados">
            <thead>
              <tr>
                <th>ID</th>
                <th>Empresa</th>
                <th>CNPJ</th>
                <th>Telefone</th>
                <th>E-mail</th>
                <th>Contato</th>
                <th>Acoes</th>
              </tr>
            </thead>

            <tbody>
              {lista.length === 0 && (
                <tr>
                  <td colSpan="7">
                    Nenhum fornecedor encontrado.
                  </td>
                </tr>
              )}

              {lista.map(f => (
                <tr key={f.id}>
                  <td>{f.id}</td>
                  <td>{f.nome_empresa}</td>
                  <td>{f.cnpj}</td>
                  <td>{f.telefone}</td>
                  <td>{f.email}</td>
                  <td>{f.contato_principal}</td>
                  <td>
                    <div className="acoes">
                      <button
                        className="btn editar"
                        disabled={bloqueado}
                        onClick={() => editar(f)}
                      >
                        Editar
                      </button>

                      <button
                        className="btn excluir"
                        disabled={bloqueado}
                        onClick={() => excluir(f)}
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
