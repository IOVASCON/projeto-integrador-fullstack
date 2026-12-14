module.exports = function instalarIntegridadeVCE(db) {
    db.exec(`
        CREATE TRIGGER IF NOT EXISTS vce_validar_movimento
        BEFORE INSERT ON vce_movimentacoes
        BEGIN
            SELECT RAISE(
                ABORT,
                'Destino ou responsavel inativo ou inexistente'
            )
            WHERE NOT EXISTS (
                SELECT 1 FROM vce_locais
                WHERE id = NEW.local_destino_id
                  AND ativo = 1
            ) OR NOT EXISTS (
                SELECT 1 FROM vce_responsaveis
                WHERE id = NEW.responsavel_destino_id
                  AND ativo = 1
            );

            SELECT RAISE(
                ABORT,
                'Origem divergente ou entrada ausente'
            )
            WHERE NEW.tipo <> 'ENTRADA'
              AND NOT EXISTS (
                SELECT 1
                FROM vce_localizacao_atual
                WHERE ferramenta_id = NEW.ferramenta_id
                  AND local_id = NEW.local_origem_id
                  AND responsavel_id = NEW.responsavel_origem_id
            );
        END;

        CREATE TRIGGER IF NOT EXISTS vce_historico_sem_update
        BEFORE UPDATE ON vce_movimentacoes
        BEGIN
            SELECT RAISE(
                ABORT,
                'Historico nao pode ser alterado'
            );
        END;

        CREATE TRIGGER IF NOT EXISTS vce_historico_sem_delete
        BEFORE DELETE ON vce_movimentacoes
        BEGIN
            SELECT RAISE(
                ABORT,
                'Historico nao pode ser excluido'
            );
        END;
    `);
};
