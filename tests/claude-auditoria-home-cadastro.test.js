import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = (p) => readFile(new URL(p, import.meta.url), 'utf8');

test('popup Réveillon não tapa a home, só a rota própria', async () => {
  const s = await read('../src/components/reveillon/ReveillonLanding.jsx');
  assert.match(s, /const mostrar = ativo && naRota/);
  assert.doesNotMatch(s, /pathname === "\/" && !fechado/);
});

test('período grátis unificado na oferta de Natal até 12/01/2027', async () => {
  for (const p of ['../src/pages/AjudaFaq.jsx','../src/pages/PrestadorFundador.jsx','../src/i18n/translations.js','../src/components/sejaprestador/HeroSection.jsx']) {
    const s = await read(p);
    assert.doesNotMatch(s, /2 meses|60 dias|dois meses|100 primeiros/i, p);
    assert.match(s, /12\/01\/2027/, p);
  }
});

test('Privacidade e Termos não pedem CPF ou RG', async () => {
  const priv = await read('../src/pages/PoliticaPrivacidade.jsx');
  assert.doesNotMatch(priv, /Documentos de identificação \(CPF, RG\) para verificação/);
  const termos = await read('../src/pages/TermosDeUso.jsx');
  assert.doesNotMatch(termos, /nome completo, CPF e data de nascimento/);
});

test('links quebrados têm prerender e rewrite', async () => {
  const pre = await read('../scripts/prerender-head.js');
  const vercel = await read('../vercel.json');
  for (const r of ['/Home','/reveillon-trancoso-2027','/destinos/trancoso','/PrestadorFundador']) {
    assert.match(pre, new RegExp(r.replaceAll('/','\\/')));
    assert.match(vercel, new RegExp(r.replaceAll('/','\\/')));
  }
  assert.match(vercel, /frame-src [^;]*https:\/\/trancosoeventos\.com\.br/);
});

test('topo deslogado sem Meus Pedidos e perfil com capa e bio opcionais', async () => {
  const layout = await read('../src/Layout.jsx');
  assert.match(layout, /'\/CadastroNovo'/);
  assert.match(layout, /: !user \? \[/);
  const perfil = await read('../src/pages/MeuPerfilPrestador.jsx');
  assert.doesNotMatch(perfil, /Foto de capa é obrigatória|Biografia é obrigatória/);
  const mapa = await read('../src/components/map/ServiceLocationMap.jsx');
  assert.doesNotMatch(mapa, /Falha ao carregar Google Maps/);
  assert.match(mapa, /sem travar seu cadastro/);
});
