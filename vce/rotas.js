const inicializar = require('./schema');
const instalarIntegridade = require('./integridade');
const criarControlador = require('./controlador');

module.exports = function criarRotasVCE(db, api) {
    const { responder, lerJSON, validarId, erro } = api;
    db.exec('BEGIN IMMEDIATE');
    try {
        inicializar(db);
        instalarIntegridade(db);
        db.exec('COMMIT');
    } catch (e) {
        db.exec('ROLLBACK');
        throw e;
    }
    const v = criarControlador(db);
    require('./demo')(v);

    function naoPermitido(res, allow) {
        res.setHeader('Allow', allow);
        erro(405, 'Metodo nao permitido.');
    }

    return async function atenderVCE(req, res, rota, metodo) {
        const colecoes = {
            '/api/vce/locais': [v.listarLocais, v.cadastrarLocal],
            '/api/vce/responsaveis': [v.listarResponsaveis, v.cadastrarResponsavel],
            '/api/ferramentas': [v.listarFerramentas, v.cadastrarFerramenta]
        };
        if (Object.hasOwn(colecoes, rota)) {
            const [listar, cadastrar] = colecoes[rota];
            if (metodo === 'GET') responder(res, 200, listar());
            else if (metodo === 'POST') responder(res, 201, cadastrar(await lerJSON(req)));
            else naoPermitido(res, 'GET, POST');
            return true;
        }

        const item = rota.match(/^\/api\/ferramentas\/([^/]+)(?:\/(localizacao|movimentacoes))?$/);
        if (!item) return false;
        const id = validarId(item[1]);
        if (item[2] === 'movimentacoes') {
            if (metodo === 'GET') responder(res, 200, v.historico(id));
            else if (metodo === 'POST') responder(res, 201, v.movimentar(id, await lerJSON(req)));
            else naoPermitido(res, 'GET, POST');
        } else {
            if (metodo !== 'GET') naoPermitido(res, 'GET');
            responder(res, 200, item[2] === 'localizacao' ? v.localizacao(id) : v.buscar(id));
        }
        return true;
    };
};
