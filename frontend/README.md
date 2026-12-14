# Frontend — Fase 3 | VCE 1.1.0

O módulo VCE integra o menu original e permite consultas e operações patrimoniais: cadastro de locais, responsáveis e ferramentas, transferência, devolução, pesquisa ampliada e histórico. A seleção é invalidada quando a pesquisa muda, exigindo nova seleção antes de movimentar.

Na raiz do projeto, mantenha o backend da Fase 3 em execução na porta 3002. Em outro terminal:

```powershell
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run dev
```

Acesse `http://localhost:5174/`. O proxy de desenvolvimento e de preview aponta para a porta 3002. Não confundir com a Fase 2 (5173/3001).

```powershell
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run lint
```

Para preview da compilação, pare o Vite de desenvolvimento e execute `npm.cmd --prefix frontend run preview`. O backend precisa estar ativo. A publicação da API não implica hospedagem do frontend.

Consulte o README da raiz para o modo demonstrativo, exemplos de chamadas e limitações de segurança.

---

## Documentação histórica do frontend da Fase 2

Os endereços e instruções abaixo pertencem à versão original, preservada na branch main.

# Frontend - Sistema de Controle de Estoque

Projeto Integrador - Full Stack

Faculdade GRAN - Ciencia da Computacao

Autor: Izairton Oliveira de Vasconcelos

## 1. Tecnologias

- React.js
- Vite
- JavaScript
- HTML
- CSS
- Fetch API

## 2. Modulos

| Componente | Responsabilidade |
|------------|------------------|
| App.jsx | Interface principal e navegacao |
| Produtos.jsx | Gerenciamento de produtos |
| Fornecedores.jsx | Gerenciamento de fornecedores |
| Associacoes.jsx | Relacionamentos N:N |
| services/api.js | Comunicacao com a API REST |
| vite.config.js | Configuracao do servidor e proxy |

## 3. Instalacao

A partir da pasta frontend:

```powershell
npm.cmd ci
```

## 4. Execucao

```powershell
npm.cmd run dev
```

Acesse:

http://localhost:5173/

O backend deve estar ativo em:

http://127.0.0.1:3001/

Consulte o README principal para iniciar o backend
com as variaveis de ambiente adequadas.

## 5. Comunicacao com a API

O modulo services/api.js centraliza as requisicoes HTTP,
o envio de dados JSON e o tratamento das respostas
e mensagens de erro.

O proxy do Vite encaminha as requisicoes /api
para o backend local na porta 3001.

## 6. Funcionalidades

### Produtos

Cadastro, listagem, edicao, exclusao, imagem opcional,
validacao de duplicidade e indicadores financeiros.

### Fornecedores

Cadastro, listagem, edicao, exclusao e validacao
de duplicidade de CNPJ.

### Associacoes

Criacao e remocao de vinculos entre produtos e
fornecedores, consulta direta e consulta inversa.

## 7. Compilacao

```powershell
npm.cmd run build
```

Os arquivos compilados sao gerados em dist.

## 8. Visualizacao da compilacao

```powershell
npm.cmd run preview
```

O backend deve continuar ativo na porta 3001.

## 9. Auditoria funcional

Em 14/12/2026, os testes integrados confirmaram:

- 2 produtos.
- 2 fornecedores.
- 4 relacionamentos N:N.
- 200 unidades em estoque.
- Valor total de R$ 11.625,00.

A base utilizada nos testes e independente da base
original e do ambiente hospedado no Render.

## 10. Documentacao complementar

Consulte o README principal do repositorio:

https://github.com/IOVASCON/projeto-integrador-fullstack

---

Projeto Integrador - Full Stack

Faculdade GRAN - 2026