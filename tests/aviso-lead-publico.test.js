import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const entry = readFileSync(new URL('../base44/functions/createPublicLead/entry.ts', import.meta.url), 'utf8');
const notify = readFileSync(new URL('../base44/functions/createPublicLead/notify.ts', import.meta.url), 'utf8');

test('lead público avisa a equipe só depois de gravar e sem derrubar a resposta', () => {
  assert.match(entry, /import \{ avisarEquipe \} from '\.\/notify\.ts';/);
  const criar = entry.indexOf('entities.Lead.create(');
  const avisar = entry.indexOf('await avisarEquipe(');
  const duplicado = entry.indexOf('duplicate: true');
  assert.ok(criar > 0 && avisar > criar, 'aviso vem depois do Lead.create');
  assert.ok(duplicado > 0 && duplicado < criar, 'duplicado e bot saem antes, sem aviso');
  assert.match(entry, /await avisarEquipe\([\s\S]*?\}\)\.catch\(\(\) => undefined\);/);
});

test('aviso vai para o suporte@ e para o WhatsApp interno configurado, nunca para o cliente', () => {
  assert.match(notify, /suporte@trancosoresolve\.com\.br/);
  assert.match(notify, /trc_nova_solicitacao/);
  assert.match(notify, /LEAD_ALERT_WHATSAPP/);
  assert.match(notify, /Promise\.allSettled/);
  assert.match(notify, /to: destino,/);
  assert.doesNotMatch(notify, /to: lead\.phone/);
});

test('e-mail de aviso usa o EmailJS quando configurado e só depois o e-mail do Base44', () => {
  assert.match(notify, /api\.emailjs\.com\/api\/v1\.0\/email\/send/);
  assert.match(notify, /EMAILJS_SERVICE_ID/);
  assert.match(notify, /EMAILJS_TEMPLATE_ID/);
  assert.match(notify, /EMAILJS_PUBLIC_KEY/);
  assert.match(notify, /accessToken: privateKey/);
  const emailjs = notify.indexOf('await enviarEmailJS(');
  const base44 = notify.indexOf('Core.SendEmail(montarEmailEquipe');
  assert.ok(emailjs > 0 && base44 > emailjs, 'EmailJS vem antes do e-mail do Base44');
  assert.doesNotMatch(notify, /EMAILJS_PRIVATE_KEY.*console/);
});
