import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('identidade 24/12/2026: paleta oficial nos tokens', async () => {
  const colors = await read('../src/styles/brand/tokens/colors.css');
  for (const hex of ['#E8571A', '#C1440E', '#6B7C3A', '#241D16', '#0A0A0A', '#F3E3D0']) {
    assert.match(colors, new RegExp(hex, 'i'), `falta ${hex}`);
  }
  assert.match(colors, /--brand-primary:\s+var\(--orange-500\)/);
  assert.match(colors, /--brand-on-primary:\s+var\(--espresso\)/);
  assert.match(colors, /--text-on-brand:\s+var\(--espresso\)/);
});

test('identidade 24/12/2026: Nunito nos títulos, Inter no corpo', async () => {
  const typo = await read('../src/styles/brand/tokens/typography.css');
  const css = await read('../src/index.css');
  const html = await read('../index.html');
  assert.match(typo, /--font-display: "Nunito"/);
  assert.match(typo, /--font-sans: "Inter"/);
  assert.match(css, /--font-sans: Inter/);
  assert.match(css, /--font-display: Nunito/);
  assert.match(css, /h1, h2, h3, h4, h5, h6 \{\s+font-family: Nunito/);
  assert.match(html, /family=Inter:wght@400;500;600;700/);
  assert.match(html, /Nunito-VariableFont_wght\.woff2/);
});

test('identidade 24/12/2026: botão laranja com texto espresso', async () => {
  const css = await read('../src/index.css');
  assert.match(css, /--primary: 18 82% 51%;\s+\/\* #E8571A/);
  assert.match(css, /--primary-foreground: 30 24% 11%;/);
  assert.match(css, /\.bg-brand-primary,[\s\S]*?color: #241D16;/);
  assert.doesNotMatch(css, /--primary-foreground: 0 0% 100%/);
});

test('identidade 24/12/2026: logo, favicon e redirect da raiz preservados', async () => {
  const html = await read('../index.html');
  const vercel = JSON.parse(await read('../vercel.json'));
  assert.match(html, /href="\/favicon\.svg"/);
  assert.match(html, /\/brand\/tr-perfil-favicon-32x32\.png/);
  assert.match(html, /name="theme-color" content="#E8571A"/);
  const raiz = vercel.redirects.find((r) => r.source === '/');
  assert.ok(raiz, 'redirect da raiz sumiu');
  assert.equal(raiz.permanent, false);
  assert.equal(raiz.destination, 'https://www.meubilhete.com.br/reveillon-ayumar-?cupom=TOCAEXPERIENCE');
  const csp = JSON.stringify(vercel.headers);
  assert.match(csp, /fonts\.googleapis\.com/);
  assert.match(csp, /fonts\.gstatic\.com/);
});

test('identidade 24/12/2026: chrome sem marca proibida', async () => {
  const layout = await read('../src/Layout.jsx');
  const html = await read('../index.html');
  for (const fonte of [layout, html]) {
    assert.doesNotMatch(fonte, /Friend's Party|tonyismusic|Trancoso Move/i);
  }
  assert.match(layout, /instagram\.com\/trancosoresolve/);
});
