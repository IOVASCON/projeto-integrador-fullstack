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