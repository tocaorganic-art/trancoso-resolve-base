// Categoria "Réveillon Trancoso 2027": regras da landing sazonal (02/12/2026)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const fonte = readFileSync(new URL("../src/components/reveillon/ReveillonLanding.jsx", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");

test("rota da categoria existe e o componente está montado no App", () => {
  assert.match(fonte, /REVEILLON_PATH = "\/reveillon-trancoso-2027"/);
  assert.match(app, /<ReveillonLanding/);
  assert.match(app, /path=\{REVEILLON_PATH\}/);
});

test("sai do ar sozinha em 04/01/2027 00:00 de Brasília", () => {
  assert.match(fonte, /Date\.UTC\(2027, 0, 4, 3, 0, 0\)/);
});

test("buscadores não recebem a tela por cima da home", () => {
  assert.match(fonte, /bot\|crawl/);
});

test("sem oferta de 30 dias e sem CTA de WhatsApp", () => {
  assert.doesNotMatch(fonte, /30 dias/i);
  assert.doesNotMatch(fonte, /wa\.me|whatsapp/i);
});
