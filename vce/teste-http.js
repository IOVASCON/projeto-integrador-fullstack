const assert = require('node:assert/strict');
const net = require('node:net');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const path = require('node:path');
const { setTimeout: esperar } = require('node:timers/promises');

async function portaLivre() {
    const s = net.createServer();
    s.listen(0, '127.0.0.1');
    await once(s, 'listening');
    const p = s.address().port;
    await new Promise((resolve, reject) => s.close(e => e ? reject(e) : resolve()));
    return p;
}

async function testar() {
    const porta = await portaLivre();
    const servidor = spawn(process.execPath, ['app.js'], {
        cwd: path.join(__dirname, '..'),
        env: { ...process.env, DB_PATH: ':memory:', VCE_DEMO: '0', HOST: '127.0.0.1', PORT: String(porta) },
        stdio: ['ignore', 'pipe', 'pipe']
    });
    let log = '';
    let falhaInicio;
    servidor.on('error', e => { falhaInicio = e; });
    servidor.stdout.on('data', d => { log += d; });
    servidor.stderr.on('data', d => { log += d; });
    const fim = new Promise(resolve => servidor.once('close', resolve));
    const base = 'http://127.0.0.1:' + porta;
    let total = 0;
    async function chamada(rota, metodo, status, dados, bruto = false) {
        const opcoes = { method: metodo, signal: AbortSignal.timeout(4000) };
        if (dados !== undefined) {
            opcoes.headers = { 'Content-Type': 'application/json' };
            opcoes.body = bruto ? dados : JSON.stringify(dados);
        }
        const r = await fetch(base + rota, opcoes);
        const texto = await r.text();
        assert.equal(r.status, status, metodo + ' ' + rota + ': ' + texto);
        total++;
        console.log(metodo + ' ' + rota + ' -> HTTP ' + r.status);
        return JSON.parse(texto);
    }
    try {
        // Aguarda o processo criado nesta prova confirmar a inicializacao.
        for (let i = 0; i < 100 && !log.includes('API REST EM FUNCIONAMENTO'); i++) {
            if (falhaInicio || servidor.exitCode !== null) throw falhaInicio || new Error(log);
            await esperar(100);
        }
        assert.ok(log.includes('API REST EM FUNCIONAMENTO'), 'Servidor nao iniciou: ' + log);
        const estado = await chamada('/', 'GET', 200);
        assert.equal(estado.status, 'online');
        assert.equal(estado.versao, '1.1.0');
        for (const rota of ['produtos', 'fornecedores', 'associacoes']) {
            assert.deepEqual(await chamada('/api/' + rota, 'GET', 200), []);
        }
        const alm = await chamada('/api/vce/locais','POST',201,{codigo:'ALM-01',nome:'Almoxarifado Teste',tipo:'ALMOXARIFADO'});
        const obra = await chamada('/api/vce/locais','POST',201,{codigo:'OBR-01',nome:'Obra Teste',tipo:'OBRA'});
        const r1 = await chamada('/api/vce/responsaveis','POST',201,{codigo:'R1',nome:'Almoxarife Teste'});
        const r2 = await chamada('/api/vce/responsaveis','POST',201,{codigo:'R2',nome:'Encarregado Teste'});
        assert.equal((await chamada('/api/vce/locais','GET',200)).length,2);
        assert.equal((await chamada('/api/vce/responsaveis','GET',200)).length,2);
        const dados = {codigo_patrimonial:'VEL-0001',nome:'Martelete Teste',categoria:'Eletrica',valor_aquisicao_centavos:150000,local_destino_id:alm.id,responsavel_destino_id:r1.id};
        const reg = await chamada('/api/ferramentas','POST',201,dados);
        const f = '/api/ferramentas/' + reg.ferramenta.id;
        assert.equal((await chamada(f,'GET',200)).codigo_patrimonial,'VEL-0001');
        assert.equal((await chamada('/api/ferramentas','GET',200)).length,1);
        const entrada = await chamada(f+'/localizacao','GET',200);
        assert.equal(entrada.local_id,alm.id);
        const mov = {tipo:'TRANSFERENCIA',movimentacao_anterior_id:entrada.movimentacao_id,local_destino_id:obra.id,responsavel_destino_id:r2.id};
        const atual = await chamada(f+'/movimentacoes','POST',201,mov);
        assert.equal(atual.local_id,obra.id);
        assert.equal(atual.responsavel_id,r2.id);
        assert.deepEqual(await chamada(f+'/localizacao','GET',200),atual);
        await chamada(f+'/movimentacoes','POST',409,mov);
        await chamada('/api/ferramentas','POST',409,dados);
        await chamada('/api/ferramentas','POST',400,'{',true);
        await chamada('/api/ferramentas','POST',404,{...dados,codigo_patrimonial:'VEL-0002',local_destino_id:999});
        await chamada('/api/ferramentas/999/localizacao','GET',404);
        await chamada('/api/ferramentas/abc','GET',400);
        await chamada(f+'/localizacao','DELETE',405);
        await chamada('/api/rota-inexistente','GET',404);
        const volta = await chamada(f+'/movimentacoes','POST',201,{tipo:'DEVOLUCAO',movimentacao_anterior_id:atual.movimentacao_id,local_destino_id:alm.id,responsavel_destino_id:r1.id});
        assert.equal(volta.local_id,alm.id);
        const h = await chamada(f+'/movimentacoes','GET',200);
        assert.deepEqual(h.map(x=>x.tipo),['ENTRADA','TRANSFERENCIA','DEVOLUCAO']);
        assert.equal((await chamada('/api/ferramentas','GET',200)).length,1);
        for (const rota of ['produtos', 'fornecedores', 'associacoes']) {
            assert.deepEqual(await chamada('/api/' + rota, 'GET', 200), []);
        }
        console.log('TOTAL DE CHAMADAS HTTP VALIDADAS: ' + total);
        console.log('BANCO EM MEMORIA; SERVIDOR TEMPORARIO; ROTAS ORIGINAIS GET PRESERVADAS!');
    } finally {
        if (servidor.exitCode === null && servidor.signalCode === null) servidor.kill();
        await fim;
    }
}

testar().catch(e => { console.error(e); process.exitCode = 1; });
