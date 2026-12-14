const http = require('node:http');

const produtos = require('./controllers/produtos');
const fornecedores = require('./controllers/fornecedores');
const associacoes = require('./controllers/associacoes');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST ||
    (process.env.PORT ? '0.0.0.0' : '127.0.0.1');

function erro(status, mensagem) {
    const e = new Error(mensagem);
    e.status = status;
    throw e;
}

function responder(res, status, dados) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8'
    });

    res.end(JSON.stringify(dados));
}

function validarId(valor) {
    const id = Number(valor);

    if (!/^\d+$/.test(valor) ||
        !Number.isSafeInteger(id) || id <= 0) {
        erro(400, 'Identificador invalido.');
    }

    return id;
}

async function lerJSON(req) {
    const partes = [];
    let tamanho = 0;
    const limite = 1024 * 1024;

    for await (const parte of req) {
        tamanho += parte.length;

        if (tamanho <= limite) {
            partes.push(parte);
        }
    }

    if (tamanho > limite) {
        erro(413, 'Requisicao muito grande.');
    }

    let dados;

    try {
        dados = JSON.parse(
            Buffer.concat(partes).toString('utf8')
        );
    } catch {
        erro(400, 'JSON invalido.');
    }

    if (!dados || typeof dados !== 'object' ||
        Array.isArray(dados)) {
        erro(400, 'Dados invalidos.');
    }

    return dados;
}

const atenderVCE = require('./vce/rotas')(require('./database'), {
    responder, lerJSON, validarId, erro
});

const server = http.createServer(async (req, res) => {
    try {
        const metodo = req.method;

        const url = new URL(
            req.url,
            'http://localhost'
        );

        const rota = url.pathname
            .replace(/\/+$/, '') || '/';

        // VERIFICACAO DO SERVIDOR

        if (rota === '/' && metodo === 'GET') {
            return responder(res, 200, {
                sistema: 'Projeto Integrador Full Stack',
                status: 'online',
                versao: require('./package.json').version,
                banco: 'SQLite',
                mensagem: 'API REST em funcionamento!'
            });
        }

        // PRODUTOS E FORNECEDORES

        const cadastro = rota.match(
            /^\/api\/(produtos|fornecedores)(?:\/([^/]+))?$/
        );

        if (cadastro) {
            const controlador = cadastro[1] === 'produtos'
                ? produtos
                : fornecedores;

            const id = cadastro[2] === undefined
                ? null
                : validarId(cadastro[2]);

            if (id === null) {
                if (metodo === 'GET') {
                    return responder(
                        res, 200, controlador.listar()
                    );
                }

                if (metodo === 'POST') {
                    const dados = await lerJSON(req);

                    const registro =
                        controlador.cadastrar(dados);

                    const mensagem =
                        cadastro[1] === 'produtos'
                        ? 'Produto cadastrado com sucesso!'
                        : 'Fornecedor cadastrado com sucesso!';

                    return responder(res, 201, {
                        ...registro,
                        mensagem
                    });
                }

                res.setHeader('Allow', 'GET, POST');
            } else {
                if (metodo === 'GET') {
                    return responder(
                        res, 200, controlador.buscar(id)
                    );
                }

                if (metodo === 'PUT') {
                    const dados = await lerJSON(req);

                    return responder(
                        res, 200,
                        controlador.atualizar(id, dados)
                    );
                }

                if (metodo === 'DELETE') {
                    return responder(
                        res, 200, controlador.excluir(id)
                    );
                }

                res.setHeader(
                    'Allow', 'GET, PUT, DELETE'
                );
            }

            erro(405, 'Metodo nao permitido.');
        }

        // ASSOCIACOES

        if (rota === '/api/associacoes') {
            if (metodo === 'GET') {
                return responder(
                    res, 200, associacoes.listar()
                );
            }

            if (metodo === 'POST') {
                const dados = await lerJSON(req);

                return responder(
                    res, 201, associacoes.associar(dados)
                );
            }

            res.setHeader('Allow', 'GET, POST');
            erro(405, 'Metodo nao permitido.');
        }

        // DESASSOCIAR PRODUTO E FORNECEDOR

        const vinculo = rota.match(
            /^\/api\/associacoes\/([^/]+)\/([^/]+)$/
        );

        if (vinculo) {
            if (metodo === 'DELETE') {
                return responder(
                    res, 200,
                    associacoes.desassociar(
                        validarId(vinculo[1]),
                        validarId(vinculo[2])
                    )
                );
            }

            res.setHeader('Allow', 'DELETE');
            erro(405, 'Metodo nao permitido.');
        }

        // FORNECEDORES DE UM PRODUTO

        const porProduto = rota.match(
            /^\/api\/produtos\/([^/]+)\/fornecedores$/
        );

        if (porProduto) {
            if (metodo === 'GET') {
                return responder(
                    res, 200,
                    associacoes.listarFornecedores(
                        validarId(porProduto[1])
                    )
                );
            }

            res.setHeader('Allow', 'GET');
            erro(405, 'Metodo nao permitido.');
        }

        // PRODUTOS DE UM FORNECEDOR

        const porFornecedor = rota.match(
            /^\/api\/fornecedores\/([^/]+)\/produtos$/
        );

        if (porFornecedor) {
            if (metodo === 'GET') {
                return responder(
                    res, 200,
                    associacoes.listarProdutos(
                        validarId(porFornecedor[1])
                    )
                );
            }

            res.setHeader('Allow', 'GET');
            erro(405, 'Metodo nao permitido.');
        }

        if (await atenderVCE(req, res, rota, metodo)) return;

        erro(404, 'Rota nao encontrada.');

    } catch (e) {
        const status = e.status || 500;

        if (status === 500) {
            console.error(e);
        }

        responder(res, status, {
            erro: status === 500
                ? 'Erro interno do servidor.'
                : e.message
        });
    }
});

server.listen(PORT, HOST, () => {
    console.log('======================================');
    console.log('PROJETO INTEGRADOR - FULL STACK');
    console.log('API REST EM FUNCIONAMENTO');
    console.log('Servidor: http://' + HOST + ':' + PORT);
    console.log('Banco de dados: SQLite');
    console.log('======================================');
});
