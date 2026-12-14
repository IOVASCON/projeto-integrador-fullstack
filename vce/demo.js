// Dados exclusivamente ficticios para o servidor academico descartavel.
module.exports = function prepararDemo(v, env = process.env) {
    if (env.VCE_DEMO !== '1') return false;
    if (env.DB_PATH !== ':memory:') {
        throw new Error('VCE_DEMO exige DB_PATH=:memory:.');
    }
    if (v.listarLocais().length || v.listarResponsaveis().length || v.listarFerramentas().length) {
        throw new Error('O modo demonstrativo exige um banco VCE vazio.');
    }
    const alm = v.cadastrarLocal({codigo:'ALM-01', nome:'Almoxarifado Central', tipo:'ALMOXARIFADO'});
    const obras = ['A','B'].map((letra,i) => v.cadastrarLocal({codigo:'OBR-0'+(i+1), nome:'Obra Demonstrativa '+letra, tipo:'OBRA'}));
    const resp = v.cadastrarResponsavel({codigo:'RESP-01', nome:'Almoxarife Demonstrativo'});
    const encarregados = ['A','B'].map((letra,i) => v.cadastrarResponsavel({codigo:'RESP-0'+(i+2), nome:'Encarregado Demonstrativo '+letra}));
    const bens = [
        {nome:'Martelete Eletrico', marca:'Bosch', modelo:'GBH 2-26', valor_aquisicao_centavos:150000},
        {nome:'Parafusadeira Eletrica', marca:'Makita', modelo:'DDF482', valor_aquisicao_centavos:85000}
    ];
    for (const [i,bem] of bens.entries()) {
        const numero = i+1;
        const registro = v.cadastrarFerramenta({...bem, codigo_patrimonial:'VEL-000'+numero,
            categoria:'Ferramenta Eletrica', numero_serie:'DEMO-2026-00'+numero,
            data_aquisicao:'2026-12-14', fornecedor_nome:'Fornecedor Demonstrativo', nota_fiscal:'DEMO-00'+numero,
            local_destino_id:alm.id, responsavel_destino_id:resp.id, observacao:'Entrada ficticia para demonstracao'});
        const id = registro.ferramenta.id;
        const mov = v.movimentar(id,{tipo:'TRANSFERENCIA', movimentacao_anterior_id:registro.localizacao.movimentacao_id,
            local_destino_id:obras[i].id, responsavel_destino_id:encarregados[i].id, observacao:'Transferencia demonstrativa'});
        v.movimentar(id,{tipo:'DEVOLUCAO', movimentacao_anterior_id:mov.movimentacao_id,
            local_destino_id:alm.id, responsavel_destino_id:resp.id, observacao:'Devolucao demonstrativa'});
    }
    return true;
};
