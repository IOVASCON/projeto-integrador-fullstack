const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const rotas = require('./rotas');
const preparar = require('./demo');
const criar = require('./controlador');

async function prova(modo) {
    const db = new DatabaseSync(':memory:');
    try {
        db.exec('PRAGMA foreign_keys = ON');
        process.env.VCE_DEMO = modo;
        process.env.DB_PATH = ':memory:';
        let resposta;
        const atender = rotas(db, {
            responder: (_res,status,dados) => { resposta = {status,dados}; },
            validarId: Number,
            erro: (status,msg) => { throw Object.assign(new Error(msg),{status}); },
            lerJSON: async req => req.dados
        });
        async function chamada(rota, metodo='GET', dados) {
            resposta = null;
            assert.equal(await atender({dados},{},rota,metodo),true);
            assert.equal(resposta.status,metodo==='POST'?201:200);
            return resposta.dados;
        }
        const bens = await chamada('/api/ferramentas');
        if (modo !== '1') {
            assert.equal(bens.length,0);
            assert.equal((await chamada('/api/vce/locais')).length,0);
            const v = criar(db);
            assert.throws(()=>preparar(v,{VCE_DEMO:'1',DB_PATH:'arquivo.sqlite'}),/exige DB_PATH/);
            assert.equal(v.listarLocais().length,0);
            console.log('MODO NORMAL VAZIO E PROTECAO CONTRA BANCO EM DISCO VALIDADOS!');
            return;
        }
        assert.equal(bens.length,2);
        assert.equal((await chamada('/api/vce/locais')).length,3);
        assert.equal((await chamada('/api/vce/responsaveis')).length,3);
        let total=0;
        for (const id of [1,2]) {
            const raiz='/api/ferramentas/'+id;
            const bem=await chamada(raiz);
            total+=bem.valor_aquisicao_centavos;
            const local=await chamada(raiz+'/localizacao');
            assert.equal(local.local_id,1);
            assert.equal(local.movimentacao_id,id*3);
            assert.deepEqual((await chamada(raiz+'/movimentacoes')).map(m=>m.tipo),['ENTRADA','TRANSFERENCIA','DEVOLUCAO']);
        }
        assert.equal(total,235000);
        assert.throws(()=>preparar(criar(db)),/banco VCE vazio/);
        const mov=await chamada('/api/ferramentas/1/movimentacoes','POST',{tipo:'TRANSFERENCIA',movimentacao_anterior_id:3,local_destino_id:2,responsavel_destino_id:2});
        assert.equal(mov.local_id,2);
        assert.equal((await chamada('/api/ferramentas/1/localizacao')).movimentacao_id,mov.movimentacao_id);
        assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
        assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);
        console.log('MODO DEMO: 2 BENS, 6 MOVIMENTOS INICIAIS, R$ 2.350,00 E TRANSFERENCIA VALIDADA!');
    } finally { db.close(); }
}
(async()=>{ await prova('0'); await prova('1'); await prova('1'); console.log('RECRIACAO EM DOIS BANCOS NOVOS APROVADA!'); })().catch(e=>{console.error(e);process.exitCode=1;});
