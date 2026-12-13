const db = require('../database');
const produtos = require('./produtos');
const fornecedores = require('./fornecedores');

function erro(status, mensagem) {
    const e = new Error(mensagem);
    e.status = status;
    throw e;
}

function validarId(valor) {
    if (!['number', 'string'].includes(typeof valor)) {
        erro(400, 'Identificador invalido.');
    }

    const id = Number(valor);

    if (!Number.isSafeInteger(id) || id <= 0) {
        erro(400, 'Identificador invalido.');
    }

    return id;
}

function listar() {
    return db.prepare(`
        SELECT
            p.id AS produto_id,
            p.nome AS produto,
            f.id AS fornecedor_id,
            f.nome_empresa AS fornecedor,
            f.cnpj
        FROM produto_fornecedor pf
        JOIN produtos p ON p.id = pf.produto_id
        JOIN fornecedores f ON f.id = pf.fornecedor_id
        ORDER BY p.id, f.id
    `).all();
}

function listarFornecedores(produtoId) {
    const id = validarId(produtoId);
    produtos.buscar(id);

    return db.prepare(`
        SELECT f.*
        FROM fornecedores f
        JOIN produto_fornecedor pf
            ON f.id = pf.fornecedor_id
        WHERE pf.produto_id = ?
        ORDER BY f.id
    `).all(id);
}

function listarProdutos(fornecedorId) {
    const id = validarId(fornecedorId);
    fornecedores.buscar(id);

    return db.prepare(`
        SELECT p.*
        FROM produtos p
        JOIN produto_fornecedor pf
            ON p.id = pf.produto_id
        WHERE pf.fornecedor_id = ?
        ORDER BY p.id
    `).all(id);
}

function associar(dados) {
    if (!dados || typeof dados !== 'object') {
        erro(400, 'Dados invalidos.');
    }

    const produtoId = validarId(dados.produto_id);
    const fornecedorId = validarId(dados.fornecedor_id);

    produtos.buscar(produtoId);
    fornecedores.buscar(fornecedorId);

    const existente = db.prepare(`
        SELECT produto_id
        FROM produto_fornecedor
        WHERE produto_id = ?
          AND fornecedor_id = ?
    `).get(produtoId, fornecedorId);

    if (existente) {
        erro(409, 'Fornecedor ja esta associado a este produto!');
    }

    db.prepare(`
        INSERT INTO produto_fornecedor (
            produto_id,
            fornecedor_id
        ) VALUES (?, ?)
    `).run(produtoId, fornecedorId);

    return {
        mensagem: 'Fornecedor associado com sucesso ao produto!',
        produto_id: produtoId,
        fornecedor_id: fornecedorId
    };
}

function desassociar(produtoId, fornecedorId) {
    const p = validarId(produtoId);
    const f = validarId(fornecedorId);

    const resultado = db.prepare(`
        DELETE FROM produto_fornecedor
        WHERE produto_id = ?
          AND fornecedor_id = ?
    `).run(p, f);

    if (resultado.changes === 0) {
        erro(404, 'Associacao nao encontrada.');
    }

    return {
        mensagem: 'Fornecedor desassociado com sucesso!'
    };
}

module.exports = {
    listar,
    listarFornecedores,
    listarProdutos,
    associar,
    desassociar
};
