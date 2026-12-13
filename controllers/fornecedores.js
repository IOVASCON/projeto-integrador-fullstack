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

    const campos = [
        'nome_empresa',
        'cnpj',
        'endereco',
        'telefone',
        'email',
        'contato_principal'
    ];

    for (const campo of campos) {
        if (typeof dados[campo] !== 'string' ||
            !dados[campo].trim()) {
            erro(400, 'Campo obrigatorio: ' + campo);
        }
    }

    const fornecedor = {
        nome_empresa: dados.nome_empresa.trim(),
        cnpj: dados.cnpj.replace(/[.\s\/-]/g, ''),
        endereco: dados.endereco.trim(),
        telefone: dados.telefone.trim(),
        email: dados.email.trim().toLowerCase(),
        contato_principal: dados.contato_principal.trim()
    };

    if (!/^\d{14}$/.test(fornecedor.cnpj)) {
        erro(400, 'CNPJ invalido.');
    }

    if (!/^\d{10,11}$/.test(
        fornecedor.telefone.replace(/[\s()+-]/g, '')
    )) {
        erro(400, 'Telefone invalido.');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        fornecedor.email
    )) {
        erro(400, 'E-mail invalido.');
    }

    const existente = db.prepare(`
        SELECT id FROM fornecedores
        WHERE cnpj = ? AND id <> ?
    `).get(fornecedor.cnpj, id);

    if (existente) {
        erro(409, 'Fornecedor com esse CNPJ ja esta cadastrado!');
    }

    return fornecedor;
}

function listar() {
    return db.prepare(
        'SELECT * FROM fornecedores ORDER BY id'
    ).all();
}

function buscar(id) {
    const fornecedor = db.prepare(
        'SELECT * FROM fornecedores WHERE id = ?'
    ).get(id);

    if (!fornecedor) {
        erro(404, 'Fornecedor nao encontrado.');
    }

    return fornecedor;
}

function cadastrar(dados) {
    const f = validar(dados);

    const resultado = db.prepare(`
        INSERT INTO fornecedores (
            nome_empresa,
            cnpj,
            endereco,
            telefone,
            email,
            contato_principal
        ) VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        f.nome_empresa,
        f.cnpj,
        f.endereco,
        f.telefone,
        f.email,
        f.contato_principal
    );

    return buscar(Number(resultado.lastInsertRowid));
}

function atualizar(id, dados) {
    buscar(id);

    const f = validar(dados, id);

    db.prepare(`
        UPDATE fornecedores SET
            nome_empresa = ?,
            cnpj = ?,
            endereco = ?,
            telefone = ?,
            email = ?,
            contato_principal = ?
        WHERE id = ?
    `).run(
        f.nome_empresa,
        f.cnpj,
        f.endereco,
        f.telefone,
        f.email,
        f.contato_principal,
        id
    );

    return buscar(id);
}

function excluir(id) {
    buscar(id);

    db.prepare(
        'DELETE FROM fornecedores WHERE id = ?'
    ).run(id);

    return {
        mensagem: 'Fornecedor excluido com sucesso!'
    };
}

module.exports = {
    listar,
    buscar,
    cadastrar,
    atualizar,
    excluir
};
