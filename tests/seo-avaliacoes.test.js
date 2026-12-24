import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('ServicoDetalhes: sem avaliação real, nenhum aggregateRating 0/0 é publicado', async () => {
  const source = await read('../src/pages/ServicoDetalhes.jsx');

  assert.doesNotMatch(source, /"ratingValue": provider\?\.rating \|\| 0/);
  assert.doesNotMatch(source, /"reviewCount": provider\?\.total_reviews \|\| 0/);
  assert.doesNotMatch(source, /"rating": \{\s*"@type": "AggregateRating"/);
  assert.match(source, /providerSchema\.aggregateRating = \{/);
  assert.match(source, /ratingValue >= 1 && ratingValue <= 5/);
  assert.match(source, /reviewCount > 0/);
  assert.match(source, /"itemReviewed": \{ "@type": "Person"/);
  assert.match(source, /"worstRating": 1/);
});

test('PrestadorPerfil: review só com nota válida, itemReviewed e escala completa', async () => {
  const source = await read('../src/pages/PrestadorPerfil.jsx');

  assert.match(source, /ratingValue >= 1 && ratingValue <= 5/);
  assert.match(source, /reviewCount > 0/);
  assert.match(source, /Number\(r\.rating\) >= 1 && Number\(r\.rating\) <= 5/);
  assert.match(source, /"itemReviewed": \{ "@id": personSchema\["@id"\] \}/);
  assert.match(source, /"reviewRating": \{ "@type": "Rating", "ratingValue": Number\(r\.rating\), "bestRating": 5, "worstRating": 1 \}/);
});
