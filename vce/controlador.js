function erro(status, mensagem) {
    const e = new Error(mensagem);
    e.status = status;
    throw e;
}

function objeto(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) {
        erro(400, 'Dados invalidos.');
    }
}

function texto(v, campo, limite, opcional = false) {
    if (opcional && (v == null || v === '')) return null;
    if (typeof v !== 'string' || v.trim().length > limite) {
        erro(400, 'Campo invalido: ' + campo);
    }
    const t = v.trim();
    if (!t && !opcional) erro(400, 'Campo obrigatorio: ' + campo);
    return t || null;
}

function codigo(v, campo) {
    const c = texto(v, campo, 40).toUpperCase();
    if (!/^[A-Z0-9_-]+$/.test(c)) erro(400, 'Codigo invalido.');
    return c;
}

function id(v) {
    if (!Number.isSafeInteger(v) || v <= 0) erro(400, 'ID invalido.');
    return v;
}

module.exports = function criarControladorVCE(db) {
    function transacao(fn) {
        db.exec('BEGIN IMMEDIATE');
        try {
            const r = fn();
            db.exec('COMMIT');
            return r;
        } catch (e) {
            db.exec('ROLLBACK');
            throw e;
        }
    }

    function cadastrarLocal(d) {
        objeto(d);
        const c = codigo(d.codigo, 'codigo');
        const nome = texto(d.nome, 'nome', 160);
        const tipo = texto(d.tipo, 'tipo', 30).toUpperCase();
        if (!['ALMOXARIFADO', 'OBRA', 'OUTRO'].includes(tipo)) {
            erro(400, 'Tipo de local invalido.');
        }
        return transacao(() => {
            if (db.prepare('SELECT id FROM vce_locais WHERE codigo = ?').get(c)) {
                erro(409, 'Codigo de local duplicado.');
            }
            const r = db.prepare(`INSERT INTO vce_locais
                (codigo, nome, tipo) VALUES (?, ?, ?)`).run(c, nome, tipo);
            return db.prepare('SELECT * FROM vce_locais WHERE id = ?')
                .get(Number(r.lastInsertRowid));
        });
    }

    function cadastrarResponsavel(d) {
        objeto(d);
        const c = codigo(d.codigo, 'codigo');
        const nome = texto(d.nome, 'nome', 160);
        return transacao(() => {
            if (db.prepare('SELECT id FROM vce_responsaveis WHERE codigo = ?').get(c)) {
                erro(409, 'Codigo de responsavel duplicado.');
            }
            const r = db.prepare(`INSERT INTO vce_responsaveis
                (codigo, nome) VALUES (?, ?)`).run(c, nome);
            return db.prepare('SELECT * FROM vce_responsaveis WHERE id = ?')
                .get(Number(r.lastInsertRowid));
        });
    }

    function buscar(f) {
        const r = db.prepare('SELECT * FROM vce_ferramentas WHERE id = ?').get(id(f));
        if (!r) erro(404, 'Ferramenta nao encontrada.');
        return r;
    }

    function localizacao(f) {
        buscar(f);
        const r = db.prepare(`SELECT * FROM vce_localizacao_atual
            WHERE ferramenta_id = ?`).get(f);
        if (!r) erro(409, 'Ferramenta sem entrada registrada.');
        return r;
    }

    function destino(l, r) {
        const local = db.prepare('SELECT * FROM vce_locais WHERE id = ?').get(id(l));
        const resp = db.prepare('SELECT * FROM vce_responsaveis WHERE id = ?').get(id(r));
        if (!local || !resp) erro(404, 'Local ou responsavel inexistente.');
        if (!local.ativo || !resp.ativo) erro(409, 'Local ou responsavel inativo.');
        return local;
    }

    const inserirMov = db.prepare(`INSERT INTO vce_movimentacoes (
        ferramenta_id, tipo, local_origem_id, responsavel_origem_id,
        local_destino_id, responsavel_destino_id, observacao
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`);

    function cadastrarFerramenta(d) {
        objeto(d);
        const c = codigo(d.codigo_patrimonial, 'codigo_patrimonial');
        const nome = texto(d.nome, 'nome', 160);
        const cat = texto(d.categoria, 'categoria', 100);
        const valor = d.valor_aquisicao_centavos ?? null;
        if (valor !== null && (!Number.isSafeInteger(valor) || valor < 0)) {
            erro(400, 'Valor deve ser inteiro em centavos.');
        }
        const data = texto(d.data_aquisicao, 'data_aquisicao', 10, true);
        if (data !== null && (!/^\d{4}-\d{2}-\d{2}$/.test(data) ||
            !Number.isFinite(Date.parse(data)) ||
            new Date(data).toISOString().slice(0, 10) !== data)) {
            erro(400, 'Data de aquisicao invalida.');
        }
        const extras = ['marca', 'modelo', 'numero_serie', 'fornecedor_nome', 'nota_fiscal']
            .map(k => texto(d[k], k, 160, true));
        const obs = texto(d.observacao, 'observacao', 1000, true);
        return transacao(() => {
            destino(d.local_destino_id, d.responsavel_destino_id);
            if (db.prepare(`SELECT id FROM vce_ferramentas
                WHERE codigo_patrimonial = ?`).get(c)) {
                erro(409, 'Codigo patrimonial duplicado.');
            }
            const r = db.prepare(`INSERT INTO vce_ferramentas (
                codigo_patrimonial, nome, categoria, valor_aquisicao_centavos,
                data_aquisicao, marca, modelo, numero_serie, fornecedor_nome, nota_fiscal
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
                .run(c, nome, cat, valor, data, ...extras);
            const f = Number(r.lastInsertRowid);
            inserirMov.run(f, 'ENTRADA', null, null,
                d.local_destino_id, d.responsavel_destino_id, obs);
            return { ferramenta: buscar(f), localizacao: localizacao(f) };
        });
    }

    function movimentar(f, d) {
        objeto(d);
        id(f);
        const tipo = texto(d.tipo, 'tipo', 30).toUpperCase();
        if (!['TRANSFERENCIA', 'DEVOLUCAO'].includes(tipo)) {
            erro(400, 'Tipo de movimentacao invalido.');
        }
        const anterior = id(d.movimentacao_anterior_id);
        const obs = texto(d.observacao, 'observacao', 1000, true);
        return transacao(() => {
            const atual = localizacao(f);
            if (atual.movimentacao_id !== anterior) {
                erro(409, 'Localizacao desatualizada. Consulte novamente.');
            }
            const local = destino(d.local_destino_id, d.responsavel_destino_id);
            if (tipo === 'DEVOLUCAO' && local.tipo !== 'ALMOXARIFADO') {
                erro(400, 'Devolucao deve destinar-se a um almoxarifado.');
            }
            if (atual.local_id === d.local_destino_id &&
                atual.responsavel_id === d.responsavel_destino_id) {
                erro(409, 'Movimentacao sem mudanca de custodia.');
            }
            inserirMov.run(f, tipo, atual.local_id, atual.responsavel_id,
                d.local_destino_id, d.responsavel_destino_id, obs);
            return localizacao(f);
        });
    }

    function historico(f) {
        buscar(f);
        return db.prepare(`SELECT * FROM vce_movimentacoes
            WHERE ferramenta_id = ? ORDER BY id`).all(f);
    }

    return {
        cadastrarLocal, cadastrarResponsavel, cadastrarFerramenta,
        buscar, localizacao, movimentar, historico,
        listarLocais: () => db.prepare('SELECT * FROM vce_locais ORDER BY id').all(),
        listarResponsaveis: () => db.prepare('SELECT * FROM vce_responsaveis ORDER BY id').all(),
        listarFerramentas: () => db.prepare('SELECT * FROM vce_localizacao_atual ORDER BY ferramenta_id').all()
    };
};
