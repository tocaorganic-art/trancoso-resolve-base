import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { maskEmail } from './piiMask.ts';

// Chamada pela automação de entity (User update com user_type='prestador')
// ou diretamente do CadastroTipo após set do user_type.
//
// REGRA COMERCIAL IMUTÁVEL:
// - Cada prestador pode consumir APENAS UM benefício de trial em toda a sua vida.
// - Períodos já concedidos e o trial do Plano Profissional (7 dias)
//   NÃO podem ser acumulados. Se o prestador já consumiu qualquer trial, não recebe novo.
// - trial_consumed_at, trial_type e trial_version ficam registrados para sempre.

// Comparacao timing-safe de segredos
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();

    // Suporta: (1) automação de entity ({ event, data }) ou (2) chamada admin
    let userEmail = '';
    let userName = '';

    if (payload.data) {
      // Chamada de automação de entity — protegida por segredo compartilhado.
      // REGRA DE SEGURANÇA (Tony, 13/10/2026): POST externo sem autenticação NÃO pode
      // criar/marcar trial. A automação precisa enviar o header x-automation-secret
      // igual a AUTOMATION_WEBHOOK_SECRET. Segredo ausente no ambiente => fail-closed.
      const expectedSecret = Deno.env.get('AUTOMATION_WEBHOOK_SECRET') ?? '';
      const receivedSecret = req.headers.get('x-automation-secret') ?? '';
      if (!(expectedSecret.length > 0 && timingSafeEqual(expectedSecret, receivedSecret))) {
        console.warn('[criarTrialPrestador] Automacao sem segredo valido — rejeitada.');
        return Response.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const userData = payload.data;
      if (userData.user_type !== 'prestador') {
        return Response.json({ ok: true, note: 'user_type != prestador, ignorado' });
      }
      userEmail = userData.email;
      userName = userData.full_name || '';
    } else {
      // Chamada direta: aceita do próprio usuário autenticado ou admin
      const user = await base44.auth.me();
      if (!user) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 });
      }
      if (user.role === 'admin' && payload.user_email) {
        userEmail = payload.user_email;
        userName = payload.user_name || '';
      } else {
        userEmail = user.email;
        userName = user.full_name || payload.user_name || '';
      }
    }

    if (!userEmail) {
      return Response.json({ error: 'user_email obrigatório' }, { status: 400 });
    }

    void userName;
    return Response.json({ ok: false, note: 'oferta_encerrada', message: 'Assine o plano Profissional de R$ 59,99 por mês.' });

  } catch (error) {
    console.error('[criarTrialPrestador] erro:', (error as Error).message);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
});
