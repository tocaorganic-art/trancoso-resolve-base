import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// O site responde em www e o domínio sem www redireciona para ele.
// Canonical, og:url, breadcrumb e JSON-LD precisam usar o mesmo host
// que o Google indexa, senão a página aponta para um endereço que redireciona.
const raiz = fileURLToPath(new URL('../src/', import.meta.url));

function arquivos(dir) {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  }).filter((f) => /\.(jsx?|tsx?)$/.test(f));
}

test('front-end usa só https://www.trancosoresolve.com.br nos links do próprio site', () => {
  const achados = [];
  for (const f of arquivos(raiz)) {
    readFileSync(f, 'utf8').split('\n').forEach((linha, i) => {
      if (/https:\/\/trancosoresolve\.com\.br/.test(linha)) achados.push(`${f.replace(raiz, 'src/')}:${i + 1}`);
    });
  }
  assert.deepEqual(achados, []);
});
