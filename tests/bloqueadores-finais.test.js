import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=(p)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('oferta unica sem vagas ou meses',()=>{
 const s=['src/pages/Home.jsx','src/pages/Planos.jsx','src/components/home/CTAPrestador.jsx','src/i18n/translations.js'].map(read).join('\n');
 assert.doesNotMatch(s,/100 primeiros|2 meses|50 vagas|vagasRestantes|first 100|100 premiers/i);
 assert.match(read('src/pages/Planos.jsx'),/grátis até 12\/01\/2027, sem cartão e sem renovação automática/);
 assert.match(read('src/pages/Planos.jsx'),/R\$ 59,99 por mês somente se você optar por assinar/);
});
test('termos pagamento direto sem promessas',()=>{
 const s=read('src/pages/TermosDeServico.jsx');
 assert.doesNotMatch(s,/Asaas|retenção de fundos|mediação pela equipe|contornar a plataforma/);
 assert.match(s,/pagamento do serviço é direto|Pagamento do serviço é direto/);
 assert.match(s,/Sem comissão/);
});
test('cadastro ajuda rodape privacidade',()=>{
 assert.match(read('src/pages/CadastroNovo.jsx'),/Termos de Serviço/);
 assert.match(read('src/pages/CadastroNovo.jsx'),/sem cartão e sem renovação automática/);
 assert.match(read('src/App.jsx'),/path="\/Ajuda"/);
 const l=read('src/Layout.jsx'); for(const x of ['/ajuda','/ComoFunciona','/Seguranca','/TermosDeServico']) assert.ok(l.includes(x));
 assert.match(read('src/pages/PoliticaPrivacidade.jsx'),/Compartilhamentos/);
 assert.doesNotMatch(read('src/pages/Seguranca.jsx'),/Feedbacks reais|Nunca vendemos ou compartilhamos/);
});
