const inicializarVCE = (db) => {
    db.exec(`
        CREATE TABLE IF NOT EXISTS vce_locais (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            codigo TEXT NOT NULL COLLATE NOCASE UNIQUE,
            nome TEXT NOT NULL,
            tipo TEXT NOT NULL CHECK (
                tipo IN ('ALMOXARIFADO', 'OBRA', 'OUTRO')
            ),
            ativo INTEGER NOT NULL DEFAULT 1
                CHECK (ativo IN (0, 1))
        );

        CREATE TABLE IF NOT EXISTS vce_responsaveis (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            codigo TEXT NOT NULL COLLATE NOCASE UNIQUE,
            nome TEXT NOT NULL,
            ativo INTEGER NOT NULL DEFAULT 1
                CHECK (ativo IN (0, 1))
        );

        CREATE TABLE IF NOT EXISTS vce_ferramentas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            codigo_patrimonial TEXT NOT NULL
                COLLATE NOCASE UNIQUE,
            nome TEXT NOT NULL,
            marca TEXT,
            modelo TEXT,
            numero_serie TEXT,
            categoria TEXT NOT NULL,
            data_aquisicao TEXT,
            valor_aquisicao_centavos INTEGER CHECK (
                valor_aquisicao_centavos IS NULL OR (
                    valor_aquisicao_centavos >= 0
                    AND typeof(valor_aquisicao_centavos) = 'integer'
                )
            ),
            fornecedor_nome TEXT,
            nota_fiscal TEXT,
            criado_em TEXT NOT NULL DEFAULT (
                strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            )
        );

        CREATE TABLE IF NOT EXISTS vce_movimentacoes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ferramenta_id INTEGER NOT NULL,
            tipo TEXT NOT NULL CHECK (
                tipo IN ('ENTRADA', 'TRANSFERENCIA', 'DEVOLUCAO')
            ),
            local_origem_id INTEGER,
            responsavel_origem_id INTEGER,
            local_destino_id INTEGER NOT NULL,
            responsavel_destino_id INTEGER NOT NULL,
            data_hora TEXT NOT NULL DEFAULT (
                strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            ),
            observacao TEXT,

            CHECK (
                (
                    tipo = 'ENTRADA'
                    AND local_origem_id IS NULL
                    AND responsavel_origem_id IS NULL
                )
                OR
                (
                    tipo <> 'ENTRADA'
                    AND local_origem_id IS NOT NULL
                    AND responsavel_origem_id IS NOT NULL
                    AND (
                        local_origem_id <> local_destino_id
                        OR responsavel_origem_id <> responsavel_destino_id
                    )
                )
            ),

            FOREIGN KEY (ferramenta_id)
                REFERENCES vce_ferramentas(id),

            FOREIGN KEY (local_origem_id)
                REFERENCES vce_locais(id),

            FOREIGN KEY (local_destino_id)
                REFERENCES vce_locais(id),

            FOREIGN KEY (responsavel_origem_id)
                REFERENCES vce_responsaveis(id),

            FOREIGN KEY (responsavel_destino_id)
                REFERENCES vce_responsaveis(id)
        );

        CREATE INDEX IF NOT EXISTS idx_vce_mov_ferramenta
            ON vce_movimentacoes(ferramenta_id, id DESC);

        CREATE UNIQUE INDEX IF NOT EXISTS idx_vce_entrada_unica
            ON vce_movimentacoes(ferramenta_id)
            WHERE tipo = 'ENTRADA';

        CREATE VIEW IF NOT EXISTS vce_localizacao_atual AS
            SELECT
                f.id AS ferramenta_id,
                f.codigo_patrimonial,
                f.nome AS ferramenta,
                m.id AS movimentacao_id,
                m.tipo AS ultima_movimentacao,
                l.id AS local_id,
                l.nome AS localizacao,
                l.tipo AS tipo_local,
                r.id AS responsavel_id,
                r.nome AS responsavel,
                m.data_hora
            FROM vce_ferramentas f
            JOIN vce_movimentacoes m
                ON m.id = (
                    SELECT MAX(m2.id)
                    FROM vce_movimentacoes m2
                    WHERE m2.ferramenta_id = f.id
                )
            JOIN vce_locais l
                ON l.id = m.local_destino_id
            JOIN vce_responsaveis r
                ON r.id = m.responsavel_destino_id;
    `);
};

module.exports = inicializarVCE;
