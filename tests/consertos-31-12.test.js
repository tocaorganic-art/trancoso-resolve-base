import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { servicosDeAprovados, pedidoComStatus } from '../src/api/regras.js';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('nenhuma rota redireciona para ela mesma (o roteador ignora maiúsculas)', () => {
  const app = read('src/App.jsx');
  // As páginas de pages.config são registradas antes e vencem o redirecionamento de mesmo nome;
  // o mesmo vale para uma rota de página declarada acima dele.
  const paginas = new Set([...read('src/pages.config.js').matchAll(/^\s+"(\w+)": \w+,/gm)].map((m) => '/' + m[1].toLowerCase()));
  for (const m of app.matchAll(/<Route path="([^"]+)" element=\{(<Navigate to="([^"]+)")?/g)) {
    const caminho = m[1].toLowerCase();
    if (!m[2]) { paginas.add(caminho); continue; }
    if (m[3].split('?')[0].toLowerCase() === caminho) assert.ok(paginas.has(caminho), m[1]);
  }
});

test('vitrine só mostra serviço de prestador aprovado', () => {
  const servicos = [{ id: 'a', provider_id: 'ok' }, { id: 'b', provider_id: 'pendente' }, { id: 'c' }, { id: 'd', provider_id: 't' }];
  const prestadores = [
    { id: 'ok', verified: true, full_name: 'Ana' },
    { id: 'pendente', verified: false, full_name: 'Bia' },
    { id: 't', verified: true, full_name: 'Perfil Teste' },
  ];
  assert.deepEqual(servicosDeAprovados(servicos, prestadores).map((s) => s.id), ['a']);
});

test('pedido novo nasce Pendente e pedido antigo sem situação aparece como Pendente', () => {
  assert.equal(pedidoComStatus({ id: '1' }).status, 'Pendente');
  assert.equal(pedidoComStatus({ id: '2', status: 'Confirmado' }).status, 'Confirmado');
  assert.match(read('src/api/client.js'), /registro\.status = 'Pendente'/);
});

test('avaliação é uma por pedido e o pedido pode ser concluído', () => {
  assert.match(read('src/api/client.js'), /String\(registro\.request_id\)/);
  assert.match(read('src/pages/MinhaAgenda.jsx'), /status: 'Concluído'/);
  assert.match(read('src/pages/AdminPedidos.jsx'), /status: 'Concluído'/);
  const regras = read('firebase/firestore.resolve.rules');
  assert.match(regras, /rsPedidoAvaliavel\(id, request\.resource\.data\.provider_id\)/);
  assert.match(regras, /rsPerfilMeu\(/);
});

test('botão de WhatsApp sempre desligado fica escondido', () => {
  assert.match(read('src/lib/feature-flags.js'), /CONTATO_DIRETO_WHATSAPP = false/);
  assert.match(read('src/pages/PrestadorPerfil.jsx'), /\{CONTATO_DIRETO_WHATSAPP && \(/);
});

test('sem frases quebradas sobre preço', () => {
  for (const p of ['ComoFunciona', 'ServicosCategoria', 'Manual', 'AjudaFaq', 'Planos']) {
    assert.doesNotMatch(read(`src/pages/${p}.jsx`), /é pela plataforma\.|é Você|por mês e sem renovação/, p);
  }
});
