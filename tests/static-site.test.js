import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { construir, lerProps, WHATSAPP_LINK } from '../static-site/build.mjs';

const raiz = join(fileURLToPath(import.meta.url), '..', '..');
const r = construir();
const dist = join(raiz, 'static-site/dist');
const ler = (p) => readFileSync(join(dist, p), 'utf8');

test('gera home e uma página por serviço', () => {
  assert.equal(r.paginas, 36);
  assert.ok(existsSync(join(dist, 'index.html')));
  assert.ok(existsSync(join(dist, 'servicos/diarista-trancoso/index.html')));
  assert.match(ler('sitemap.xml'), /trancosoresolve\.com\.br\/servicos\/diarista-trancoso/);
});

test('lerProps entende strings e expressões literais', () => {
  const p = lerProps(`<ServicoLocalPage a="x y" b={['um', "dois"]} c={{ k: 1 }} />`);
  assert.equal(p.a, 'x y');
  assert.deepEqual(p.b, ['um', 'dois']);
  assert.deepEqual(p.c, { k: 1 });
});

test('toda página tem canonical, formulário, honeypot e WhatsApp oficial', () => {
  for (const arq of ['index.html', 'servicos/diarista-trancoso/index.html', 'servicos/chef-trancoso/index.html']) {
    const h = ler(arq);
    assert.match(h, /<link rel="canonical" href="https:\/\/www\.trancosoresolve\.com\.br/);
    assert.match(h, /id="lead"/);
    assert.match(h, /name="site"/);
    assert.ok(h.includes(WHATSAPP_LINK));
    assert.match(h, /aria-label="WhatsApp"/);
  }
});

test('texto do cliente nunca vira HTML e JSON-LD não fecha a tag', () => {
  const h = ler('servicos/diarista-trancoso/index.html');
  assert.doesNotMatch(h, /<script>alert|<\/script><script>/);
  assert.match(h, /application\/ld\+json/);
});

test('sem rastreadores nem emoji na vitrine', () => {
  const h = ler('index.html') + ler('servicos/diarista-trancoso/index.html');
  assert.doesNotMatch(h, /googletagmanager|facebook\.net|clarity\.ms|gtag\(/);
  assert.doesNotMatch(h, /\p{Extended_Pictographic}/u);
});

test('form.js grava só em leads_resolve e config não traz segredo de servidor', () => {
  const f = ler('form.js');
  assert.match(f, /documents\/leads_resolve/);
  const cfg = ler('config.js');
  assert.doesNotMatch(cfg, /private_key|secret|service_account/i);
});
