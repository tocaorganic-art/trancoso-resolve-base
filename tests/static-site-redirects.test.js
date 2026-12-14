import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarServicos } from '../static-site/build.mjs';

const raiz = join(fileURLToPath(import.meta.url), '..', '..');
// Não gera a vitrine: os testes rodam em paralelo e static-site.test.js já usa static-site/dist.
const paginas = new Set(['/', ...carregarServicos(join(raiz, 'src/pages/servicos')).map((s) => `/servicos/${s.slug}`)]);
const regras = JSON.parse(readFileSync(join(raiz, 'static-site/firebase.json'), 'utf8')).hosting.redirects || [];
// URLs do app antigo: as seis primeiras aparecem no GA4 (90 dias); as duas últimas vêm do sitemap antigo.
const antigas = ['/guides/morar-em-trancoso', '/SejaPrestador', '/trancoso/chef', '/servicos-seguranca-trancoso', '/CadastroTipo', '/ComoFunciona', '/trancoso', '/destinos/reveillon-trancoso'];

test('toda URL antiga tem redirecionamento temporário para um destino que existe', () => {
  for (const url of antigas) {
    const regra = regras.find((r) => r.source === url);
    assert.ok(regra, `sem redirecionamento: ${url}`);
    assert.equal(regra.type, 302);
    if (regra.destination.startsWith('/')) {
      assert.ok(paginas.has(regra.destination), `destino inexistente: ${regra.destination}`);
    }
  }
});
