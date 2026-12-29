import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { avisarPedidoLogado, montarAvisoPedidoLogado } from '../src/lib/pedidoPublico.js';
import { configEntidade } from '../src/api/regras.js';

const config = { VITE_EMAILJS_SERVICE_ID: 's', VITE_EMAILJS_TEMPLATE_ID: 't', VITE_EMAILJS_PUBLIC_KEY: 'k' };
const pedidoLogado = {
  client_name: 'TESTE Cliente', client_phone: '(73) 99999-0000', client_email: 'teste@exemplo.com',
  date: '2027-01-10', time: '09:00', message: 'Trocar tomada',
  location: { address: 'Rua TESTE', number: '10', complement: '' },
};

test('admin lê os pedidos do formulário em leads_resolve, só como admin', () => {
  assert.deepEqual(configEntidade('PedidoSite'), { col: 'leads_resolve', acesso: 'admin' });
});

test('pedido com login vira aviso com prestador, serviço, data e endereço', () => {
  const p = montarAvisoPedidoLogado(pedidoLogado, { prestador: 'TESTE Prestador', servico: 'Elétrica', pagina: '/PrestadorPerfil' });
  assert.equal(p.nome, 'TESTE Cliente');
  assert.equal(p.whatsapp, '(73) 99999-0000');
  assert.equal(p.servico, 'Elétrica');
  assert.equal(p.cidade, 'Rua TESTE, 10');
  assert.match(p.mensagem, /Prestador: TESTE Prestador/);
  assert.match(p.mensagem, /2027-01-10 às 09:00/);
  assert.equal(p.origem, 'resolve:cliente:pedido-logado');
});

test('aviso do pedido com login sai pelo EmailJS e não grava nada no Firestore', async () => {
  const chamadas = [];
  const fetchFn = async (url) => { chamadas.push(url); return { ok: true }; };
  const r = await avisarPedidoLogado(pedidoLogado, { prestador: 'TESTE', pagina: '/x' }, { fetchFn, config });
  assert.equal(r, 'email_ok');
  assert.deepEqual(chamadas, ['https://api.emailjs.com/api/v1.0/email/send']);
});

test('falha no e-mail não lança erro (o pedido já foi gravado)', async () => {
  const fetchFn = async () => { throw new Error('rede'); };
  assert.equal(await avisarPedidoLogado(pedidoLogado, { pagina: '/x' }, { fetchFn, config }), 'email_erro_rede');
});

test('tela de pedidos só para admin e perfil mostra erro se o pedido falhar', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(app, /ADMIN_PAGE_KEYS = \[[^\]]*'AdminPedidos'/);
  const perfil = readFileSync(new URL('../src/pages/PrestadorPerfil.jsx', import.meta.url), 'utf8');
  assert.match(perfil, /onError: \(\) => \{\s*toast\.error/);
  assert.match(perfil, /avisarPedidoLogado/);
});
