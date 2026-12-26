import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('CadastroNovo reaproveita Base44 sem dado sensível nem promessa proibida', async () => {
  const source = await read('../src/pages/CadastroNovo.jsx');
  assert.match(source, /ServiceProvider\.filter\(\{ created_by: currentEmail \}\)/);
  assert.match(source, /ServiceProvider\.update\(providers\[0\]\.id, providerData\)/);
  assert.doesNotMatch(source, /criarTrialPrestador|grátis|gratuito/);
  assert.match(source, /LeadPrestadorForm/);
  assert.match(source, /twoFactor/);
  assert.match(source, /ClientProfile\.filter\(\{ created_by: currentEmail \}\)/);
  assert.doesNotMatch(source, /cpf|data_nascimento|nome_mae|data de nascimento|nome da mãe/i);
  assert.doesNotMatch(source, /verificado|homologado|antecedentes|garantido/i);
  assert.doesNotMatch(source, /loginWithProvider|Continuar com Google/);
});

test('login e registro ocultam Google e apontam para CadastroNovo', async () => {
  const login = await read('../src/pages/Login.jsx');
  const register = await read('../src/pages/Register.jsx');
  const config = await read('../src/pages.config.js');
  assert.doesNotMatch(login, /loginWithProvider|Continuar com Google|Continuar com Microsoft|Continuar com Facebook/);
  assert.doesNotMatch(register, /loginWithProvider|Continuar com Google/);
  assert.match(login, /\/CadastroNovo/);
  assert.match(register, /\/CadastroNovo/);
  assert.match(config, /"CadastroNovo": CadastroNovo/);
});

test('MeuPerfilPrestador tem rota direta e nao coleta dado sensivel', async () => {
  const profile = await read('../src/pages/MeuPerfilPrestador.jsx');
  const vercel = await read('../vercel.json');
  const prerender = await read('../scripts/prerender-head.js');
  assert.match(vercel, /"source": "\/MeuPerfilPrestador"/);
  assert.match(vercel, /"destination": "\/MeuPerfilPrestador\.html"/);
  assert.match(prerender, /path: '\/MeuPerfilPrestador'/);
  assert.doesNotMatch(profile, /CPF do responsável|Data de Nascimento|nome da mãe|antecedentes|VerificacaoStatusCard|ServiceProviderPrivate/);
  assert.doesNotMatch(profile, /htmlFor="cpf"|htmlFor="data_nascimento"|type="date"/);
});
