import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Pasta própria: os arquivos de teste rodam em paralelo e static-site.test.js usa static-site/dist.
const saida = mkdtempSync(join(tmpdir(), 'vitrine-medicao-'));
process.env.VITRINE_SAIDA = saida;
const { construir } = await import('../static-site/build.mjs');

const raiz = join(fileURLToPath(import.meta.url), '..', '..');
const fonte = (p) => (existsSync(join(raiz, p)) ? readFileSync(join(raiz, p), 'utf8') : '');
const gerado = (p) => readFileSync(join(saida, p), 'utf8');

function ambiente({ consentimento, gpc = false } = {}) {
  const ouvintes = {};
  const scripts = [];
  const banners = [];
  const guardado = new Map(consentimento ? [['resolve_consent', consentimento]] : []);
  const elemento = (tag) => ({ tag, botoes: {}, set innerHTML(v) { this.html = v; }, get innerHTML() { return this.html; }, remove() { this.removido = true; }, querySelector(s) { return (this.botoes[s] ||= { addEventListener: (_, f) => { this.botoes[s].clicar = f; } }); }, setAttribute() {} });
  const document = {
    createElement: elemento,
    head: { appendChild: (e) => scripts.push(e.src) },
    body: { appendChild: (e) => banners.push(e) },
    addEventListener: (n, f) => (ouvintes[n] ||= []).push(f),
  };
  const window = { RESOLVE_CFG: { ga4: 'G-TESTE12345', pixel: '111' } };
  const ctx = { window, document, navigator: { globalPrivacyControl: gpc }, localStorage: { getItem: (k) => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, v) } };
  vm.runInNewContext(fonte('static-site/analytics.js'), ctx);
  const emitir = (n, e = {}) => (ouvintes[n] || []).forEach((f) => f(e));
  const eventos = () => Array.from(window.dataLayer || []).map((a) => [...a]).filter((a) => a[0] === 'event').map((a) => a[1]);
  return { scripts, banners, emitir, eventos, window };
}

const clique = (href) => ({ target: { closest: () => ({ getAttribute: () => href }) } });
const noFormulario = { target: { closest: (s) => (s === '#lead' ? {} : null) } };

test('sem escolha: mostra o aviso e não carrega nada', () => {
  const a = ambiente();
  assert.equal(a.banners.length, 1);
  assert.deepEqual(a.scripts, []);
  a.emitir('click', clique('https://wa.me/message/x'));
  assert.deepEqual(a.eventos(), []);
});

test('ao aceitar carrega GA4 e Pixel', () => {
  const a = ambiente();
  a.banners[0].botoes['[data-aceitar]'].clicar();
  assert.ok(a.scripts.some((s) => s.includes('gtag/js?id=G-TESTE12345')));
  assert.ok(a.scripts.some((s) => s.includes('fbevents.js')));
  assert.ok(a.banners[0].removido);
});

test('recusado ou com Global Privacy Control: nada é carregado', () => {
  assert.deepEqual(ambiente({ consentimento: 'denied' }).scripts, []);
  assert.deepEqual(ambiente({ consentimento: 'granted', gpc: true }).scripts, []);
});

test('mede WhatsApp, início do formulário (uma vez) e lead gravado', () => {
  const a = ambiente({ consentimento: 'granted' });
  a.emitir('click', clique('https://wa.me/message/x'));
  a.emitir('focusin', noFormulario);
  a.emitir('focusin', noFormulario);
  a.emitir('resolve:lead');
  assert.deepEqual(a.eventos(), ['whatsapp_click', 'form_start', 'generate_lead']);
});

test('páginas geradas incluem a medição e o config traz os IDs', () => {
  construir();
  assert.match(gerado('index.html'), /src="\/analytics\.js"/);
  assert.match(gerado('analytics.js'), /resolve_consent/);
  assert.match(gerado('config.js'), /"ga4":"G-3KF75243B4"/);
});

// Sem method="post", um envio antes de o form.js carregar poria nome e telefone na URL, que o GA4 lê.
test('o formulário nunca envia os dados pela URL', () => {
  construir();
  assert.match(gerado('index.html'), /<form id="lead"[^>]* method="post"/);
});

test('o Pixel não coleta automaticamente cliques nem campos da página', () => {
  const a = ambiente({ consentimento: 'granted' });
  const fila = Array.from(a.window.fbq.queue, (args) => [...args]);
  assert.deepEqual(fila[0], ['set', 'autoConfig', false, '111']);
  assert.equal(fila[1][0], 'init');
});

test('antes do "Aceitar", clique, foco e lead não carregam nem registram nada', () => {
  const a = ambiente();
  a.emitir('click', clique('https://wa.me/message/x'));
  a.emitir('focusin', noFormulario);
  a.emitir('resolve:lead');
  assert.deepEqual(a.scripts, []);
  assert.equal(a.window.dataLayer, undefined);
  assert.equal(a.window.fbq, undefined);
});

test('eventos vão só com o nome, sem nenhum dado do visitante', () => {
  const a = ambiente({ consentimento: 'granted' });
  a.emitir('click', clique('https://wa.me/message/x'));
  a.emitir('focusin', noFormulario);
  a.emitir('resolve:lead');
  for (const args of Array.from(a.window.dataLayer, (x) => [...x]).filter((x) => x[0] === 'event')) assert.equal(args.length, 2);
});

async function enviarFormulario(ok) {
  const emitidos = [];
  let submeter;
  const nada = { hidden: false, textContent: '', disabled: false };
  const form = { dataset: {}, addEventListener: (_, f) => { submeter = f; }, querySelector: () => nada, hidden: false };
  const ctx = {
    window: { RESOLVE_CFG: { projectId: 'p', apiKey: 'k' } },
    document: { getElementById: (id) => (id === 'lead' ? form : nada), dispatchEvent: (e) => emitidos.push(e.type) },
    FormData: class { *[Symbol.iterator]() { yield ['nome', 'Ana']; yield ['whatsapp', '7399999']; } },
    Event: class { constructor(type) { this.type = type; } },
    sessionStorage: { getItem: () => null, setItem() {} },
    fetch: async () => ({ ok, status: ok ? 200 : 403 }),
  };
  vm.runInNewContext(fonte('static-site/form.js'), ctx);
  await submeter({ preventDefault() {} });
  return emitidos;
}

test('form.js só avisa lead quando o pedido foi gravado', async () => {
  assert.deepEqual(await enviarFormulario(true), ['resolve:lead']);
  assert.deepEqual(await enviarFormulario(false), []);
});
