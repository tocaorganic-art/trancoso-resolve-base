import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('Cards: fallback de categoria nunca repete override nem foto primária', async () => {
  const source = await read('../src/pages/Home.jsx');
  const fallback = source.slice(
    source.indexOf('function getCategoryFallback'),
    source.indexOf('// Monta um mapa serviceId'),
  );

  assert.doesNotMatch(fallback, /SERVICE_IMAGE_OVERRIDES/);
  assert.match(fallback, /candidate !== primaryImage/);
  assert.match(source, /fallbackSrc=\{getCategoryFallback\(service, imageSrc\)\}/);
});

test('Cards: LazyImage tenta categoria e marca local, sem ícone quebrado', async () => {
  const source = await read('../src/components/ui/LazyImage.jsx');

  assert.match(source, /BRAND_FALLBACK_SRC = "\/brand\/tr-og-link-1200x630\.png"/);
  assert.match(source, /\[src, fallbackSrc, BRAND_FALLBACK_SRC\]/);
  assert.doesNotMatch(source, /ImageOff/);
  assert.doesNotMatch(source, /bg-slate-100/);
});

test('Detalhe do serviço: capa quebrada troca para imagem de marca local', async () => {
  const source = await read('../src/pages/ServicoDetalhes.jsx');

  assert.match(source, /e\.currentTarget\.src = '\/brand\/tr-og-link-1200x630\.png'/);
});

test('Cards: sem preço inventado e sem promessa genérica de categoria', async () => {
  const source = await read('../src/pages/Home.jsx');

  assert.match(source, /service\.price > 0/);
  assert.match(source, /Sob consulta/);
  assert.doesNotMatch(source, /produtos ecológicos|Profissionais certificados|garantia de segurança/);
});

test('Card de prestador: capa sem foto usa marca local, nunca rosto mock', async () => {
  const source = await read('../src/components/providers/ProviderCard.jsx');

  assert.match(source, /fallbackSrc="\/brand\/tr-og-link-1200x630\.png"/);
  assert.doesNotMatch(source, /MOCK|mockProviderImages\.js.*photo/);
});

test('Cards: foto externa lenta nao deixa painel branco', async () => {
  const home = await read('../src/pages/Home.jsx');
  const lazy = await read('../src/components/ui/LazyImage.jsx');
  assert.doesNotMatch(home, /manuscdn\.com/);
  assert.match(lazy, /setTimeout\(\(\) => setAttempt/);
  assert.match(lazy, /5000/);
  assert.doesNotMatch(lazy, /bg-\[#F3E3D0\]/);
});
