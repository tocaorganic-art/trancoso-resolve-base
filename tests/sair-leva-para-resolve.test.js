import test from 'node:test';
import assert from 'node:assert/strict';
import { INICIO_RESOLVE, paraOInicio, caminhoSeguro } from '../src/api/regras.js';

test('início vira a entrada da Resolve, não o ingresso Ayumar', () => {
  assert.equal(INICIO_RESOLVE, '/?entrar=resolve');
  assert.equal(paraOInicio('/'), '/?entrar=resolve');
  assert.equal(paraOInicio(''), '/?entrar=resolve');
  assert.equal(paraOInicio(null), '/?entrar=resolve');
  assert.equal(paraOInicio(undefined), '/?entrar=resolve');
});

test('rotas internas não mudam ao passar por paraOInicio', () => {
  assert.equal(paraOInicio('/MeusPedidos'), '/MeusPedidos');
  assert.equal(paraOInicio('/PrestadorPerfil?id=1'), '/PrestadorPerfil?id=1');
});

test('caminhoSeguro continua devolvendo "/" para destinos inválidos', () => {
  assert.equal(caminhoSeguro('https://fora.com'), '/');
});
