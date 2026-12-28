import test from 'node:test';
import assert from 'node:assert/strict';
import { enviarPedidoPublico, montarPedido, parametrosEmail } from '../src/lib/pedidoPublico.js';

const config = {
  VITE_FIREBASE_PROJECT_ID: 'projeto-teste',
  VITE_FIREBASE_API_KEY: 'chave-teste',
  VITE_EMAILJS_SERVICE_ID: 's', VITE_EMAILJS_TEMPLATE_ID: 't', VITE_EMAILJS_PUBLIC_KEY: 'k',
};
const dados = { name: 'Ana', phone: '73999990000', email: 'ana@exemplo.com', message: 'Faxina sábado', service_interest: 'Limpeza', location: 'Trancoso', source: 'pagina-servico-limpeza', type: 'cliente', consent: true, website: '' };

test('grava em leads_resolve só com os campos que a regra do Firestore aceita', () => {
  const p = montarPedido(dados, new Date('2026-12-21T21:00:00Z'), '/servicos/diarista-trancoso');
  assert.deepEqual(Object.keys(p).sort(), ['cidade', 'criadoEm', 'mensagem', 'nome', 'origem', 'pagina', 'servico', 'status', 'whatsapp']);
  assert.equal(p.status, 'novo');
  assert.equal(p.origem, 'resolve:cliente:pagina-servico-limpeza');
  assert.match(p.mensagem, /E-mail: ana@exemplo\.com/);
});

test('e-mail de aviso usa o template do Eventos com marca [Resolve] e link do WhatsApp do cliente', () => {
  const e = parametrosEmail(montarPedido(dados, new Date(), '/x'));
  assert.equal(e.nome, '[Resolve] Ana');
  assert.match(e.detalhes, /https:\/\/wa\.me\/5573999990000/);
});

test('envia ao Firestore e depois ao EmailJS; falha do e-mail não derruba o pedido', async () => {
  const chamadas = [];
  const fetchFn = async (url) => { chamadas.push(url); return url.includes('emailjs') ? { ok: false, status: 403 } : { ok: true, status: 200 }; };
  const r = await enviarPedidoPublico(dados, { fetchFn, config, pagina: '/x' });
  assert.equal(r.ok, true);
  assert.equal(r.email, 'email_erro_403');
  assert.match(chamadas[0], /firestore\.googleapis\.com\/v1\/projects\/projeto-teste\/databases\/\(default\)\/documents\/leads_resolve\?key=chave-teste/);
  assert.match(chamadas[1], /api\.emailjs\.com/);
});

test('se o Firestore recusar, o formulário mostra erro', async () => {
  const fetchFn = async () => ({ ok: false, status: 403 });
  await assert.rejects(enviarPedidoPublico(dados, { fetchFn, config, pagina: '/x' }), /Firestore 403/);
});

test('robô (campo escondido preenchido) não grava nada', async () => {
  let chamou = false;
  const r = await enviarPedidoPublico({ ...dados, website: 'spam' }, { fetchFn: async () => { chamou = true; }, config });
  assert.equal(r.ignorado, true);
  assert.equal(chamou, false);
});

test('CSP do Vercel libera o Firestore e o EmailJS para o formulário', async () => {
  const { readFile } = await import('node:fs/promises');
  const v = await readFile(new URL('../vercel.json', import.meta.url), 'utf8');
  assert.match(v, /connect-src[^"]*https:\/\/firestore\.googleapis\.com/);
  assert.match(v, /connect-src[^"]*https:\/\/api\.emailjs\.com/);
});
