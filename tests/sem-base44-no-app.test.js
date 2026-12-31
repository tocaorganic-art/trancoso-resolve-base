import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  separarPrestador, juntarPrestador, ordenar, filtroLocal, caminhoSeguro, configEntidade,
  prestadorPublico, traduzirErro,
} from '../src/api/regras.js';
import { lerArquivo } from '../src/lib/arquivoFirestore.js';
import { configFirebase } from '../src/api/firebase.js';

async function arquivos(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await arquivos(p));
    else if (/\.(js|jsx)$/.test(e.name)) out.push(p);
  }
  return out;
}

test('nenhum arquivo do app usa o SDK do Base44', async () => {
  const raiz = fileURLToPath(new URL('../src', import.meta.url));
  for (const f of await arquivos(raiz)) {
    const src = await readFile(f, 'utf8');
    assert.doesNotMatch(src, /@base44\/|base44Client|base44\.(auth|entities|functions|integrations|agents)/, f);
  }
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.dependencies['@base44/sdk'], undefined);
  assert.equal(pkg.dependencies['@base44/vite-plugin'], undefined);
  const vercel = await readFile(new URL('../vercel.json', import.meta.url), 'utf8');
  assert.doesNotMatch(vercel, /base44\.app\/api|\*\.base44\.com/);
});

test('prestador: contato e documentos nunca vão para o perfil público', () => {
  const { publico, privado } = separarPrestador({
    full_name: 'Ana', occupation: 'Pintor', phone: '73999', email: 'a@x.com', cpf: '1',
    created_by: 'a@x.com', created_by_id: 'uid1',
    location: { city: 'Trancoso', neighborhood: 'Centro', address: 'Rua A', lat: 1, lng: 2 },
  });
  assert.deepEqual(Object.keys(publico).sort(), ['created_by_id', 'full_name', 'location', 'occupation']);
  assert.deepEqual(publico.location, { city: 'Trancoso', neighborhood: 'Centro' });
  assert.equal(privado.phone, '73999');
  assert.equal(privado.location.address, 'Rua A');
  const junto = juntarPrestador({ ...publico, id: 'p1' }, privado);
  assert.equal(junto.id, 'p1');
  assert.equal(junto.phone, '73999');
  assert.equal(junto.location.lat, 1);
  const vitrine = prestadorPublico({ ...junto });
  assert.equal(vitrine.phone, undefined);
  assert.deepEqual(vitrine.location, { city: 'Trancoso', neighborhood: 'Centro' });
});

test('ordenação e filtros no navegador', () => {
  const l = [{ d: '2026-01-02' }, { d: null }, { d: '2026-01-03' }, { d: '2026-01-01' }];
  assert.deepEqual(ordenar(l, '-d').map((x) => x.d), ['2026-01-03', '2026-01-02', '2026-01-01', null]);
  assert.deepEqual(ordenar(l, 'd').map((x) => x.d), ['2026-01-01', '2026-01-02', '2026-01-03', null]);
  const { iguais, locais } = filtroLocal({ a: 1, b: { $in: [2, 3] }, c: undefined, d: [5] });
  assert.deepEqual(iguais, { a: 1 });
  assert.equal(locais({ b: 3, d: 5 }), true);
  assert.equal(locais({ b: 4, d: 5 }), false);
});

test('redirecionamento depois do login fica no próprio site', () => {
  assert.equal(caminhoSeguro('/MeusPedidos?x=1'), '/MeusPedidos?x=1');
  assert.equal(caminhoSeguro('https://malicioso.com/x'), '/');
  assert.equal(caminhoSeguro('//malicioso.com'), '/');
  assert.equal(caminhoSeguro(''), '/');
});

test('entidades desconhecidas ficam só para admin e erros saem em português', () => {
  assert.deepEqual(configEntidade('CampaignPost'), { col: 'resolve_adm_CampaignPost', acesso: 'admin' });
  assert.equal(configEntidade('ServiceRequest').col, 'resolve_pedidos');
  assert.equal(traduzirErro({ code: 'auth/email-already-in-use' }).status, 409);
  assert.match(traduzirErro({ code: 'permission-denied' }).message, /permissão/);
});

test('config do Firebase usa o authDomain padrão do projeto', () => {
  assert.deepEqual(configFirebase({ VITE_FIREBASE_PROJECT_ID: 'toca-eventos', VITE_FIREBASE_API_KEY: 'k' }),
    { apiKey: 'k', authDomain: 'toca-eventos.firebaseapp.com', projectId: 'toca-eventos' });
});

test('/api/arquivo devolve só imagem e recusa id estranho', async () => {
  const cfg = { projectId: 'p', apiKey: 'k' };
  assert.equal((await lerArquivo('../x', cfg)).status, 400);
  const ok = await lerArquivo('abcDEF1234567890', {
    ...cfg,
    fetcher: async (url) => {
      assert.match(url, /resolve_arquivos\/abcDEF1234567890\?key=k$/);
      return { ok: true, status: 200, json: async () => ({ fields: { dados: { stringValue: 'AAEC' }, tipo: { stringValue: 'image/webp' } } }) };
    },
  });
  assert.equal(ok.tipo, 'image/webp');
  assert.equal(ok.bytes.length, 3);
  const html = await lerArquivo('abcDEF1234567890', {
    ...cfg,
    fetcher: async () => ({ ok: true, status: 200, json: async () => ({ fields: { dados: { stringValue: 'AA' }, tipo: { stringValue: 'text/html' } } }) }),
  });
  assert.equal(html.status, 404);
});
