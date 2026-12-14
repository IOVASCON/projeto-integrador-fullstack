import Associacoes from './pages/Associacoes.jsx'
import Fornecedores from './pages/Fornecedores.jsx'
import { useState } from 'react'
import Produtos from './pages/Produtos'
import VCE from './pages/VCE.jsx'
import './App.css'

const modulos = [
  {
    id: 'produtos',
    titulo: 'Produtos',
    simbolo: '📦',
    descricao: 'Cadastro e gerenciamento de produtos'
  },
  {
    id: 'fornecedores',
    titulo: 'Fornecedores',
    simbolo: '🚚',
    descricao: 'Cadastro e gerenciamento de fornecedores'
  },
  {
    id: 'associacoes',
    titulo: 'Associações',
    simbolo: '🔗',
    descricao: 'Vínculos entre produtos e fornecedores'
  },
  {
    id: 'vce',
    titulo: 'VCE - Ferramentas',
    simbolo: '🛠️',
    descricao: 'Patrimônio, localização e custódia'
  }
]

function App() {
  const [pagina, setPagina] = useState('produtos')

  const modulo = modulos.find(
    item => item.id === pagina
  )

  return (
    <div className="app">
      <header className="cabecalho">
        <h1>SISTEMA DE CONTROLE DE ESTOQUE</h1>
        <p>Projeto Integrador - Full Stack</p>
      </header>

      <main className="conteudo">
        <nav className="menu" aria-label="Menu principal">
          {modulos.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={pagina === item.id}
              className={
                pagina === item.id
                  ? 'menu-item ativo'
                  : 'menu-item'
              }
              onClick={() => setPagina(item.id)}
            >
              <span className="simbolo" aria-hidden="true">
                {item.simbolo}
              </span>
              <strong>{item.titulo}</strong>
              <small>{item.descricao}</small>
            </button>
          ))}
        </nav>

        <section className="painel">
          <h2>{modulo.titulo}</h2>
          <p>{modulo.descricao}</p>

          {pagina === 'produtos' ? (
            <Produtos />
          ) : pagina === 'fornecedores' ? (
            <Fornecedores />
          ) : pagina === 'associacoes' ? (
            <Associacoes />
          ) : pagina === 'vce' ? (
            <VCE />
          ) : (
            <div className="placeholder">
              <span className="simbolo" aria-hidden="true">
                {modulo.simbolo}
              </span>
              <h3>Modulo de {modulo.titulo}</h3>
              <p>Funcionalidades em desenvolvimento.</p>
            </div>
          )}
        </section>
      </main>

      <footer className="rodape">
        React.js | Node.js | SQLite | API REST
        <br />
        Projeto Integrador - Fase 3 - Versao 1.1.0
      </footer>
    </div>
  )
}

export default App
