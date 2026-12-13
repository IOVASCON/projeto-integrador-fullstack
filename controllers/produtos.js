const db = require('../database');

function erro(status, mensagem) {
    const e = new Error(mensagem);
    e.status = status;
    throw e;
}

function validar(dados, id = 0) {
    if (!dados || typeof dados !== 'object') {
        erro(400, 'Dados invalidos.');
    }

    for (const campo of ['nome', 'descricao', 'categoria']) {
        if (typeof dados[campo] !== 'string' ||
            !dados[campo].trim()) {
            erro(400, 'Campo obrigatorio: ' + campo);
        }
    }

    const produto = {
        nome: dados.nome.trim(),
        codigo_barras: String(dados.codigo_barras ?? '').trim() || null,
        descricao: dados.descricao.trim(),
        quantidade: Number(dados.quantidade ?? 0),
        categoria: dados.categoria.trim(),
        preco: dados.preco == null || dados.preco === ''
            ? null : Number(dados.preco),
        data_validade: dados.data_validade || null,
        imagem: dados.imagem || null
    };

    if (!Number.isSafeInteger(produto.quantidade) ||
        produto.quantidade < 0) {
        erro(400, 'Quantidade invalida.');
    }

    if (produto.preco !== null &&
        (!Number.isFinite(produto.preco) ||
        produto.preco < 0)) {
        erro(400, 'Preco invalido.');
    }

    if (produto.codigo_barras &&
        !/^\d+$/.test(produto.codigo_barras)) {
        erro(400, 'Codigo de barras invalido.');
    }

    if (produto.codigo_barras) {
        const existente = db.prepare(
            'SELECT id FROM produtos WHERE codigo_barras = ? AND id <> ?'
        ).get(produto.codigo_barras, id);

        if (existente) {
            erro(409, 'Produto com este codigo de barras ja esta cadastrado!');
        }
    }

    return produto;
}

function listar() {
    return db.prepare(
        'SELECT * FROM produtos ORDER BY id'
    ).all();
}

function buscar(id) {
    const produto = db.prepare(
        'SELECT * FROM produtos WHERE id = ?'
    ).get(id);

    if (!produto) {
        erro(404, 'Produto nao encontrado.');
    }

    return produto;
}

function cadastrar(dados) {
    const p = validar(dados);

    const resultado = db.prepare(`
        INSERT INTO produtos (
            nome, codigo_barras, descricao,
            quantidade, categoria, preco,
            data_validade, imagem
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
        p.nome, p.codigo_barras, p.descricao,
        p.quantidade, p.categoria, p.preco,
        p.data_validade, p.imagem
    );

    return buscar(Number(resultado.lastInsertRowid));
}

function atualizar(id, dados) {
    buscar(id);
    const p = validar(dados, id);

    db.prepare(`
        UPDATE produtos SET
            nome = ?,
            codigo_barras = ?,
            descricao = ?,
            quantidade = ?,
            categoria = ?,
            preco = ?,
            data_validade = ?,
            imagem = ?
        WHERE id = ?
    `).run(
        p.nome, p.codigo_barras, p.descricao,
        p.quantidade, p.categoria, p.preco,
        p.data_validade, p.imagem, id
    );

    return buscar(id);
}

function excluir(id) {
    buscar(id);

    db.prepare(
        'DELETE FROM produtos WHERE id = ?'
    ).run(id);

    return { mensagem: 'Produto excluido com sucesso!' };
}

module.exports = {
    listar,
    buscar,
    cadastrar,
    atualizar,
    excluir
};
