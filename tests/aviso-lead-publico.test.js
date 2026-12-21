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
