import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=(f)=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('home tem head completo e conteudo estatico',()=>{
 const h=read('index.html');
 for(const x of ['lang="pt-BR"','charset="UTF-8"','name="viewport"','<title>','name="description"','rel="canonical"','property="og:title"','rel="icon"','<main id="conteudo">','<h1>','/PoliticaPrivacidade']) assert.ok(h.includes(x),x);
});
test('prerender gera h1 main hreflang da rota e limpa schema noindex',()=>{
 const s=read('scripts/prerender-head.js');
 for(const x of ['hreflang="pt-BR"','<main id="conteudo">','<h1>${h1}</h1>','route.noIndex','PoliticaDevolucoes','Política de Privacidade']) assert.ok(s.includes(x),x);
});
test('CSP libera Google Ads e security.txt existe',()=>{
 const v=read('vercel.json');
 for(const x of ['googleads.g.doubleclick.net','www.googleadservices.com','td.doubleclick.net','/PoliticaDevolucoes.html']) assert.ok(v.includes(x),x);
 assert.match(read('public/.well-known/security.txt'),/Contact: mailto:/);
});
test('canonical e hreflang da home apontam para a raiz',()=>{
 const h=read('index.html');
 for(const x of ['rel="canonical" href="https://www.trancosoresolve.com.br/"','hreflang="pt-BR" href="https://www.trancosoresolve.com.br/"','hreflang="x-default" href="https://www.trancosoresolve.com.br/"','property="og:url" content="https://www.trancosoresolve.com.br/"']) assert.ok(h.includes(x),x);
 assert.ok(!h.includes('?entrar=resolve'));
});
test('404 proprio com noindex e link de volta',()=>{
 const h=read('public/404.html');
 for(const x of ['name="robots" content="noindex, nofollow"','<h1>Página não encontrada</h1>','href="/"','href="/ServicosCategoria"']) assert.ok(h.includes(x),x);
});
