import { escapeHtml } from './security.ts';

/**
 * Aviso interno de lead novo (Tony, 21/12/2026): o pedido ficava só no
 * painel do Base44, sem e-mail nem WhatsApp. Este aviso é best-effort:
 * nunca derruba a gravação do lead e nunca escreve para o cliente.
 */

const EQUIPE_EMAIL = 'suporte@trancosoresolve.com.br';
const TEMPLATE_ALERTA = 'trc_nova_solicitacao';
const TIMEOUT_MS = 8000;

export type LeadParaAviso = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  type: string;
  serviceInterest?: string;
  location?: string;
  source: string;
  message?: string;
};

function comTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ]);
}

/** Só dígitos, com DDI 55 quando vier número nacional de 10-11 dígitos. */
export function numeroAlerta(valor: string | undefined | null): string {
  const digitos = String(valor || '').replace(/\D/g, '');
  if (/^\d{10,11}$/.test(digitos)) return `55${digitos}`;
  if (/^\d{12,15}$/.test(digitos)) return digitos;
  return '';
}

export function montarEmailEquipe(lead: LeadParaAviso, agora: string) {
  const esc = escapeHtml;
  const servico = lead.serviceInterest || 'Serviço não informado';
  const tipo = lead.type === 'prestador' ? 'Prestador (quer se cadastrar)' : 'Cliente (quer contratar)';
  const whatsDigitos = lead.phone.replace(/\D/g, '');
  const painel = lead.type === 'prestador'
    ? 'https://trancosoresolve.com.br/FilaVerificacao'
    : 'https://trancosoresolve.com.br/AdminPrestadores';

  return {
    to: EQUIPE_EMAIL,
    from_name: 'Trancoso Resolve | Sistema',
    subject: `Novo pedido no site: ${esc(lead.name)} (${esc(servico)})`,
    body: `Novo pedido pelo site. Responda o cliente pelo WhatsApp.

Nome: ${esc(lead.name)}
Tipo: ${tipo}
WhatsApp do cliente: ${esc(lead.phone)}
Abrir conversa: https://wa.me/${whatsDigitos}
E-mail: ${esc(lead.email || '(não informado)')}
Serviço: ${esc(servico)}
Local: ${esc(lead.location || '(não informado)')}
Origem: ${esc(lead.source)}
Mensagem: ${esc(lead.message || '(sem mensagem)')}

Recebido em: ${agora}
Painel: ${painel}
Código do pedido: ${esc(lead.id)}`,
  };
}

async function enviarWhatsAppEquipe(lead: LeadParaAviso): Promise<string> {
  const token = Deno.env.get('WHATSAPP_TOKEN');
  const phoneNumberId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
  const destino = numeroAlerta(Deno.env.get('LEAD_ALERT_WHATSAPP'));
  if (!token || !phoneNumberId || !destino) return 'whatsapp_nao_configurado';

  const parametros = [
    lead.name,
    lead.serviceInterest || 'serviço',
    lead.location || 'Trancoso',
  ].map((texto) => ({ type: 'text', text: String(texto).slice(0, 60) }));

  const resposta = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: destino,
      type: 'template',
      template: {
        name: TEMPLATE_ALERTA,
        language: { code: 'pt_BR' },
        components: [{ type: 'body', parameters: parametros }],
      },
    }),
  });
  if (!resposta.ok) {
    const dados = await resposta.json().catch(() => ({}));
    throw new Error(dados?.error?.message || `Meta HTTP ${resposta.status}`);
  }
  return 'whatsapp_enviado';
}

export async function avisarEquipe(base44: any, lead: LeadParaAviso): Promise<void> {
  const agora = new Date().toLocaleString('pt-BR', {
    timeZone: 'America/Bahia',
    dateStyle: 'short',
    timeStyle: 'short',
  });

  const [email, whatsapp] = await Promise.allSettled([
    comTimeout(base44.asServiceRole.integrations.Core.SendEmail(montarEmailEquipe(lead, agora)), TIMEOUT_MS),
    comTimeout(enviarWhatsAppEquipe(lead), TIMEOUT_MS),
  ]);

  // Log sem dados pessoais: só o resultado de cada canal.
  console.log('[createPublicLead] aviso equipe', JSON.stringify({
    lead: lead.id,
    email: email.status === 'fulfilled' ? 'ok' : `erro:${(email.reason as Error)?.message || 'falha'}`,
    whatsapp: whatsapp.status === 'fulfilled' ? whatsapp.value : `erro:${(whatsapp.reason as Error)?.message || 'falha'}`,
  }));
}
