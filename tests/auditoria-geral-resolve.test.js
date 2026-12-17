import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
test('auditoria: rotas principais têm prerender e rewrite',()=>{
 const routes=['AjudaFaq','ajuda','FAQ','faq','ComoFunciona','como-funciona','Seguranca','Termos','TermosDeServico','TermosDeUso','termos-de-uso','Privacidade','PoliticaPrivacidade','politica-privacidade'];
 const pre=read('scripts/prerender-head.js'); const vercel=JSON.parse(read('vercel.json'));
 for(const r of routes){assert.match(pre,new RegExp(`path: '/${r}'`));assert.ok(vercel.rewrites.some(x=>x.source==='/'+r&&x.destination==='/'+r+'.html'),r)}
});
test('auditoria: CadastroTipo e fluxos sensíveis redirecionam',()=>{
 const app=read('src/App.jsx'); assert.match(app,/path="\/CadastroTipo" element=\{<Navigate to="\/CadastroNovo"/); assert.match(app,/path="\/VerificacaoAntecedentes" element=\{<Navigate to="\/CadastroNovo"/); assert.doesNotMatch(read('src/pages.config.js'),/CadastroTipo/); assert.doesNotMatch(read('src/components/auth/CompletarPerfilModal.jsx'),/birth_date|Data de nascimento/);
});
test('auditoria: WhatsApp concierge tem código TR',()=>assert.match(read('src/data/conciergeContent.js'),/TR-CONCIERGE/));
test('auditoria: promessas públicas proibidas fora do escopo interno',()=>{
 const files=['index.html','scripts/prerender-head.js','src/Layout.jsx','src/pages/Home.jsx','src/data/conciergeContent.js'];
 for(const f of files) assert.doesNotMatch(read(f).replaceAll('AdminAntecedentes','AdminInterno'),/verificad[oa]s?|verificação de identidade|confirmação criminal|homologad[oa]s?|pagamento garantido|antecedentes|avaliações reais/i,f);
});
