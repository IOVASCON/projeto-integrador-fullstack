# Projeto Integrador Full Stack — Fase 3

## VCE — Velos Controle de Estoque | versão 1.1.0

Faculdade GRAN — Bacharelado em Ciência da Computação

Autor: Izairton Oliveira de Vasconcelos

Atividade prática — 14/12/2026. Protótipo acadêmico com dados exclusivamente fictícios.

### Objetivo e arquitetura

Ampliação do sistema original de produtos, fornecedores e associações para o controle individual de ferramentas e equipamentos de um almoxarifado de construção civil. O VCE identifica o patrimônio, registra sua aquisição, localização, responsável pela guarda e histórico de movimentações. A aquisição e a entrada inicial são atômicas; movimentações desatualizadas são rejeitadas; os registros históricos são protegidos contra edição e exclusão pelo mecanismo SQLite. O valor de aquisição é armazenado em centavos inteiros e não representa depreciação ou valor contábil atualizado.

- Branch original: `main`, versão 1.0.0, commit `703a45a80d632475d805ac57f0ac02172e8cdf86`.
- Branch desta extensão: `fase3-vce`, versão 1.1.0.
- Backend: Node.js, API REST nativa e SQLite (`node:sqlite`).
- Frontend: React e Vite; módulo VCE integrado ao menu original.
- Módulos VCE: `vce/schema.js`, `integridade.js`, `controlador.js`, `rotas.js`, `demo.js`, `teste-demo.js` e `teste-http.js`.
- Interface: `frontend/src/pages/VCE.jsx`, `VCEOperacoes.jsx` e `VCE.css`.

### Executar a Fase 3 localmente (Windows PowerShell)

Os comandos abaixo valem para esta branch e substituem os endereços locais da documentação histórica da Fase 2. Utilize Node.js compatível com `node:sqlite` e as dependências do Vite; a bancada foi homologada com Node.js 26.15.0.

```powershell
git clone --branch fase3-vce https://github.com/IOVASCON/projeto-integrador-fullstack.git
cd projeto-integrador-fullstack
$env:VCE_DEMO = "0"
$env:DB_PATH = Join-Path (Get-Location).Path "estoque.sqlite"
$env:HOST = "127.0.0.1"
$env:PORT = "3002"
npm.cmd start
```

Em um segundo terminal, na raiz do mesmo projeto:

```powershell
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run dev
```

Abra `http://localhost:5174/` e selecione VCE - Ferramentas. O proxy encaminha `/api` para `http://127.0.0.1:3002`. No modo normal o banco inicia vazio quando não existe arquivo anterior; cadastre apenas dados fictícios. O arquivo SQLite local não é distribuído pelo Git.

### Modo demonstrativo descartável

Para testar com registros predefinidos, inicie outro processo em vez do backend normal (pare o backend local da porta 3002 antes de reutilizá-la):

```powershell
$env:VCE_DEMO = "1"
$env:DB_PATH = ":memory:"
$env:HOST = "127.0.0.1"
$env:PORT = "3002"
npm.cmd start
```

A inicialização em memória recria dois bens, três locais, três responsáveis e seis movimentações, com valor de aquisição total de R$ 2.350,00. As alterações deste modo são descartadas ao encerrar ou reiniciar o processo. O modo demo recusa configuração de banco em disco. Não utilize dados pessoais ou empresariais reais.

### Novos endpoints REST

| Método | Rota | Finalidade |
|---|---|---|
| POST | `/api/vce/locais` | Cadastrar local ou obra |
| GET | `/api/vce/locais` | Listar locais |
| POST | `/api/vce/responsaveis` | Cadastrar responsável |
| GET | `/api/vce/responsaveis` | Listar responsáveis |
| POST | `/api/ferramentas` | Cadastrar patrimônio e entrada inicial |
| GET | `/api/ferramentas` | Listar ferramentas e custódia |
| GET | `/api/ferramentas/:id` | Consultar ficha patrimonial |
| POST | `/api/ferramentas/:id/movimentacoes` | Transferir ou devolver |
| GET | `/api/ferramentas/:id/localizacao` | Consultar custódia atual |
| GET | `/api/ferramentas/:id/movimentacoes` | Consultar histórico |

### Duas chamadas principais da atividade prática

**1. Consulta de localização:** `GET http://127.0.0.1:3002/api/ferramentas/1/localizacao` (sem Body). Esperado: HTTP 200 e os campos `localizacao`, `responsavel` e `movimentacao_id`.

**2. Registro de movimentação:** `POST http://127.0.0.1:3002/api/ferramentas/1/movimentacoes`, com `Content-Type: application/json`.

Exemplo para uma instância demo recém-inicializada, com a ferramenta 1 no almoxarifado e última movimentação 3:

```json
{
  "tipo": "TRANSFERENCIA",
  "movimentacao_anterior_id": 3,
  "local_destino_id": 2,
  "responsavel_destino_id": 2,
  "observacao": "Transferencia academica demonstrativa"
}
```

Esperado: HTTP 201, localização Obra Demonstrativa A. Antes de repetir, consulte o estado atual via GET e use o `movimentacao_id` retornado; confirme também os IDs de destino nas listas de locais e responsáveis. Uma operação desatualizada retorna HTTP 409. Para devolver ao almoxarifado, use `DEVOLUCAO`, IDs de destino 1 e 1, e o identificador atualizado. A URL pública da Fase 3 será registrada após implantação e homologação na nuvem.

### Testes e limitações

```powershell
npm.cmd test
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run lint
```

A suíte HTTP usa um processo temporário com SQLite em memória e modo demo desativado. A suíte demo verifica o modo normal, a proteção contra banco em disco e a recriação dos registros. Antes desta consolidação foram aprovados 30 testes HTTP, 18 verificações de pesquisa e seleção, nove operações manuais via Insomnia e o ciclo de cadastro, transferência e devolução pela interface React. Existe um aviso não impeditivo conhecido no componente original `Produtos.jsx`.

A aplicação é um protótipo acadêmico sem autenticação ou autorização por usuário. O modo demonstrativo público não oferece persistência nem isolamento entre visitantes. Não se destina à produção empresarial; autenticação, permissões, infraestrutura persistente, backups e revisão de segurança seriam necessários. Os dados locais e os da demonstração não são compartilhados.

---

## Documentação histórica da Fase 2 (versão 1.0.0)

O conteúdo a seguir foi preservado como registro da entrega anterior. Seus comandos, versão e URLs correspondem à Fase 2, não ao ambiente VCE desta branch.

# Projeto Integrador - Full Stack

## Sistema de Controle de Estoque

**Instituicao:** Faculdade GRAN\
**Curso:** Bacharelado em Ciencia da Computacao\
**Disciplina:** Projeto Integrador\
**Autor:** Izairton Oliveira de Vasconcelos\
**Versao do sistema:** 1.0.0\
**Data de homologacao dos testes locais:** 14/12/2026\

https://faculdade.grancursosonline.com.br/

---

## 1. Objetivo

Desenvolvimento de um sistema Full Stack de controle de
estoque, contemplando o cadastro e gerenciamento de
produtos, fornecedores e seus relacionamentos.

O projeto demonstra a integracao entre interface web,
servicos REST e banco de dados relacional, incluindo
validacoes operacionais e indicadores financeiros.

## 2. Tecnologias utilizadas

- JavaScript
- Node.js
- React.js
- Vite
- SQLite
- API REST
- HTML e CSS
- Git e GitHub
- Insomnia
- Visual Studio Code
- Render

Ambiente local utilizado nos testes:

- Node.js 26.15.0
- npm 11.21.3
- React 19.3.1
- Vite 8.4.3

## 3. Arquitetura

```text
Navegador
    |
Frontend React + Vite
    |
Requisicoes HTTP / JSON
    |
API REST - Node.js
    |
Controladores
    |
Banco de dados SQLite
```

O frontend realiza requisicoes HTTP para os servicos
disponibilizados pelo backend.

O Vite utiliza um proxy local para encaminhar as
requisicoes iniciadas por /api ao backend na porta 3001.

## 4. Estrutura do projeto

```text
projeto-integrador-fullstack/
|
|-- controllers/
|   |-- produtos.js
|   |-- fornecedores.js
|   |-- associacoes.js
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- assets/
|   |   |-- pages/
|   |   |   |-- Produtos.jsx
|   |   |   |-- Produtos.css
|   |   |   |-- Fornecedores.jsx
|   |   |   |-- Fornecedores.css
|   |   |   |-- Associacoes.jsx
|   |   |   |-- Associacoes.css
|   |   |-- services/
|   |   |   |-- api.js
|   |   |-- App.jsx
|   |   |-- App.css
|   |   |-- index.css
|   |   |-- main.jsx
|   |-- package.json
|   |-- package-lock.json
|   |-- vite.config.js
|   |-- index.html
|   |-- README.md
|
|-- app.js
|-- database.js
|-- package.json
|-- .gitignore
|-- README.md
```

Os bancos SQLite locais, as dependencias instaladas
e os arquivos gerados pela compilacao nao integram
o versionamento do codigo-fonte.

## 5. Funcionalidades

### 5.1 Produtos

- Cadastro de produtos.
- Consulta e listagem.
- Edicao de registros.
- Exclusao mediante confirmacao.
- Validacao de codigo de barras duplicado.
- Controle de quantidade em estoque.
- Cadastro de categoria.
- Cadastro de preco unitario.
- Data de validade opcional.
- Cadastro opcional de imagem.
- Calculo do valor total por produto.
- Calculo do valor total do estoque.

### 5.2 Fornecedores

- Cadastro de fornecedores.
- Consulta e listagem.
- Edicao de registros.
- Exclusao mediante confirmacao.
- Validacao de CNPJ duplicado.
- Dados de endereco, telefone e e-mail.
- Identificacao do contato principal.

### 5.3 Associacoes

- Associacao entre produtos e fornecedores.
- Relacionamento muitos-para-muitos (N:N).
- Consulta de fornecedores por produto.
- Consulta de produtos por fornecedor.
- Bloqueio de associacoes duplicadas.
- Desassociacao mediante confirmacao.
- Preservacao dos cadastros ao remover um vinculo.
- Exibicao dos detalhes do produto selecionado.
- Indicadores quantitativos dos relacionamentos.

## 6. Indicadores financeiros

O valor de cada produto em estoque e calculado por:

Valor do produto = Quantidade x Preco unitario

O valor total do estoque corresponde a soma dos
valores individuais dos produtos cadastrados.

Esses indicadores possuem finalidade gerencial e
demonstrativa, sem caracterizar avaliacao contabil
formal do estoque.

## 7. Instalacao e execucao local

### 7.1 Requisitos

- Git
- Node.js com suporte ao SQLite nativo
- npm
- Navegador web

Recomenda-se utilizar o ambiente Node.js informado
na secao de tecnologias utilizadas.

### 7.2 Clonar o repositorio

```powershell
git clone https://github.com/IOVASCON/projeto-integrador-fullstack.git

Set-Location projeto-integrador-fullstack
```

### 7.3 Executar o backend

No primeiro terminal PowerShell, a partir da raiz:

```powershell
$env:DB_PATH = Join-Path (Get-Location).Path "estoque_frontend.sqlite"
$env:HOST = "127.0.0.1"
$env:PORT = "3001"

npm.cmd start
```

Endereco local do backend:

http://127.0.0.1:3001/

O banco SQLite utilizado neste procedimento e local
e independente do ambiente hospedado na nuvem.

### 7.4 Executar o frontend

Abra um segundo terminal PowerShell na raiz do projeto:

```powershell
Set-Location frontend

npm.cmd ci

npm.cmd run dev
```

Endereco da interface:

http://localhost:5173/

Os dois servidores devem permanecer em funcionamento
durante a utilizacao local do sistema.

## 8. API REST

### Ambiente local

http://127.0.0.1:3001/

### Ambiente em nuvem - Render

https://projeto-integrador-fullstack-u629.onrender.com/

### Tres chamadas funcionais para avaliacao

As chamadas abaixo podem ser realizadas pelo Insomnia
ou diretamente pelo navegador.

| Metodo | Endpoint | Finalidade |
|--------|----------|------------|
| GET | /api/produtos | Listar produtos |
| GET | /api/fornecedores | Listar fornecedores |
| GET | /api/associacoes | Listar relacionamentos |

Enderecos completos:

- https://projeto-integrador-fullstack-u629.onrender.com/api/produtos
- https://projeto-integrador-fullstack-u629.onrender.com/api/fornecedores
- https://projeto-integrador-fullstack-u629.onrender.com/api/associacoes

Uma resposta HTTP 200 com uma lista vazia [] indica
uma consulta bem-sucedida, sem registros cadastrados.

O ambiente academico nao exige autenticacao.

## 9. Codigos HTTP utilizados

| Codigo | Significado |
|--------|-------------|
| 200 | Operacao realizada com sucesso |
| 201 | Registro criado |
| 400 | Requisicao invalida |
| 404 | Registro nao encontrado |
| 409 | Conflito ou duplicidade |
| 500 | Erro interno do servidor |

## 10. Homologacao funcional

Os testes realizados contemplaram:

- Cadastro de produtos e fornecedores.
- Consulta e atualizacao dos registros.
- Exclusao mediante confirmacao.
- Bloqueio de codigo de barras duplicado.
- Bloqueio de CNPJ duplicado.
- Cadastro e recuperacao de imagem de produto.
- Criacao de associacoes.
- Bloqueio de associacoes duplicadas.
- Desassociacao e reassociacao.
- Consulta direta e inversa.
- Relacionamento N:N.
- Conferencia financeira do estoque.
- Compilacao do frontend.
- Preservacao do backend original.

### Resultado da auditoria local de 14/12/2026

| Produto | Quantidade | Preco unitario | Valor total |
|---------|------------|----------------|-------------|
| Cimento CP II | 150 | R$ 37,50 | R$ 5.625,00 |
| Areia Media | 50 | R$ 120,00 | R$ 6.000,00 |
| TOTAL | 200 | - | R$ 11.625,00 |

Resultados confirmados:

- 2 produtos.
- 2 fornecedores.
- 4 associacoes.
- 200 unidades em estoque.
- R$ 11.625,00 de valor total.
- Nenhuma divergencia financeira nos testes.

Os registros acima sao dados ficticios de homologacao
e nao representam uma operacao comercial real.

Os bancos locais nao sao publicados no GitHub.
Assim, o avaliador podera iniciar com uma base vazia
e cadastrar seus proprios registros de teste.

## 11. Compilacao do frontend

A partir da pasta frontend:

```powershell
npm.cmd run build
```

A compilacao gera os arquivos de distribuicao
na pasta dist.

Para visualizar localmente a compilacao:

```powershell
npm.cmd run preview
```

O backend deve permanecer ativo na porta 3001.

## 12. Hospedagem e limitacoes

A API REST foi publicada no Render em 13/12/2026.

O plano gratuito pode suspender o servico durante
periodos de inatividade, ocasionando demora na
primeira requisicao.

O armazenamento local da instancia gratuita nao
possui garantia de persistencia entre reinicializacoes
e novas implantacoes.

Por esse motivo, o ambiente em nuvem deve ser
utilizado exclusivamente para demonstracao academica.

A interface React possui execucao local documentada
neste repositorio.

Nao utilizar dados pessoais ou empresariais reais
neste ambiente demonstrativo sem autenticacao.

## 13. Repositorio

https://github.com/IOVASCON/projeto-integrador-fullstack

## 14. Consideracoes finais

O projeto integra os conceitos de desenvolvimento
frontend, backend, banco de dados relacional,
servicos REST e controle de versoes.

A homologacao funcional e financeira demonstra a
coerencia dos resultados obtidos nos cenarios
de teste executados.

A metodologia de desenvolvimento adotou verificacoes
progressivas, compilacao, backups e mecanismos de
preservacao dos arquivos anteriormente homologados.

---

Izairton Oliveira de Vasconcelos

Bacharelado em Ciencia da Computacao - Faculdade GRAN

Projeto Integrador - 2026