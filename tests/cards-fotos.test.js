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
