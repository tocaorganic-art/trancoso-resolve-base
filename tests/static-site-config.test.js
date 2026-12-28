import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(fileURLToPath(import.meta.url), '..', '..');
// Pasta própria: os arquivos de teste rodam em paralelo e static-site.test.js usa static-site/dist.
const saida = mkdtempSync(join(tmpdir(), 'vitrine-config-'));
const env = (extra) => ({ ...process.env, VITRINE_SAIDA: saida, VITE_FIREBASE_PROJECT_ID: '', VITE_FIREBASE_API_KEY: '', ...extra });
const rodar = (args, extra) => spawnSync(process.execPath, ['static-site/build.mjs', ...args], { cwd: raiz, env: env(extra), encoding: 'utf8' });

// Sem config o formulário publicado recusa todo pedido, então o build não pode terminar "com sucesso".
test('build pela linha de comando falha sem as variáveis do Firebase', { skip: existsSync(join(raiz, 'static-site/.env.local')) }, () => {
  const r = rodar([]);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /VITE_FIREBASE_PROJECT_ID/);
});

test('--sem-firebase permite gerar uma prévia sem o formulário configurado', () => {
  assert.equal(rodar(['--sem-firebase']).status, 0);
});

test('build com as variáveis gera config.js preenchido', () => {
  const r = rodar([], { VITE_FIREBASE_PROJECT_ID: 'projeto-teste', VITE_FIREBASE_API_KEY: 'chave-teste' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(join(saida, 'config.js'), 'utf8'), /"projectId":"projeto-teste"/);
});
