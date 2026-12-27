import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// Decisão do Tony (21/12/2026): as páginas públicas não prometem verificação
// de identidade, checagem de antecedentes nem certificação dos prestadores.
const PROMESSAS = /Polícia Federal|bases oficiais \(|passam por verificação de identidade|confirmação de disponibilidade criminais|certificações NR10|registro no CREA/;

test('páginas públicas não prometem verificação nem certificação dos prestadores', () => {
  const arquivos = execFileSync('git', ['ls-files', 'src/pages', 'src/components'], { encoding: 'utf8' })
    .split('\n')
    .filter((f) => /\.(jsx?|tsx?)$/.test(f) && existsSync(f))
    .filter((f) => !/^src\/(pages\/(admin\/|Admin|FilaVerificacao|Verificacao)|components\/(verificacao|admin)\/)/.test(f));
  const achados = arquivos.filter((f) =>
    readFileSync(f, 'utf8').split('\n').some((l) => PROMESSAS.test(l) && !/Nunca afirme/.test(l)),
  );
  assert.deepEqual(achados, []);
});
