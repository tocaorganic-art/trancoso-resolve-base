import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('CadastroNovo usa o cliente Firebase sem dado sensível nem promessa proibida', async () => {
  const source = await read('../src/pages/CadastroNovo.jsx');
  assert.match(source, /ServiceProvider\.filter\(\{ created_by: currentEmail \}\)/);
  assert.match(source, /ServiceProvider\.update\(providers\[0\]\.id, providerData\)/);
  assert.doesNotMatch(source, /criarTrialPrestador|base44|grátis|gratuito/);
  assert.match(source, /LeadPrestadorForm/);
  assert.doesNotMatch(source, /twoFactor|verifyOtp/);
  assert.match(source, /ClientProfile\.filter\(\{ created_by: currentEmail \}\)/);
  assert.doesNotMatch(source, /cpf|data_nascimento|nome_mae|data de nascimento|nome da mãe/i);
  assert.doesNotMatch(source, /verificado|homologado|antecedentes|garantido/i);
  assert.match(source, /loginWithProvider\('google'\)/);
});

test('login oferece Google pelo Firebase e registro aponta para CadastroNovo', async () => {
  const login = await read('../src/pages/Login.jsx');
  const register = await read('../src/pages/Register.jsx');
  const config = await read('../src/pages.config.js');
  assert.match(login, /loginWithProvider\("google"\)/);
  assert.doesNotMatch(login, /Continuar com Microsoft|Continuar com Facebook|twoFactor/);
  assert.doesNotMatch(register, /verifyOtp|setToken/);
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
