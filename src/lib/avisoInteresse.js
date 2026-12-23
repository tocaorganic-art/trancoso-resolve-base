// Aviso de interesse do formulário /participar: manda um e-mail para a equipe pelo EmailJS
// (mesma conta e modelo do Trancoso Eventos, que chega em adm@trancosoresolve.com.br).
// Substitui a função registrarInteresseRegional, que não existe no backend e fazia o envio falhar.
// Variáveis públicas por natureza (vão para o navegador), configuradas no Vercel:
// VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY.

const env = import.meta.env || {};
const corta = (v, n) => (v == null ? '' : String(v).trim().slice(0, n));

const ROTULO_PERFIL = { cliente: 'Cliente', prestador: 'Prestador', lojista: 'Lojista ou empresa' };

export function parametrosInteresse(form, utm = {}) {
  const perfil = ROTULO_PERFIL[form.profile_type] || corta(form.profile_type, 40);
  const digitos = corta(form.whatsapp, 40).replace(/\D/g, '');
  const wa = digitos ? `https://wa.me/${digitos.startsWith('55') ? digitos : `55${digitos}`}` : '';
  const origem = [utm.utm_source, utm.utm_medium, utm.utm_campaign].filter(Boolean).join(' / ');
  return {
    nome: `[Resolve participar] ${corta(form.nome, 120)}`,
    whatsapp: corta(form.whatsapp, 40),
    evento: `Trancoso Resolve: ${perfil}`,
    servicos: [corta(form.category_interest, 120), corta(form.locality, 60)].filter(Boolean).join(' | '),
    chegada: '',
    saida: '',
    pessoas: '',
    mensagem: corta(form.message, 1000),
    detalhes: [
      `Perfil: ${perfil}`,
      form.email ? `E-mail: ${corta(form.email, 120)}` : '',
      origem ? `Origem: ${origem}` : '',
      'Página: /participar',
      wa ? `Abrir conversa: ${wa}` : '',
    ].filter(Boolean).join(' | '),
  };
}

export async function enviarInteresse(form, utm = {}, { fetchFn = fetch, config = env } = {}) {
  const { VITE_EMAILJS_SERVICE_ID: s, VITE_EMAILJS_TEMPLATE_ID: t, VITE_EMAILJS_PUBLIC_KEY: k } = config;
  if (!s || !t || !k) throw new Error('EmailJS não configurado');
  const r = await fetchFn('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service_id: s, template_id: t, user_id: k, template_params: parametrosInteresse(form, utm) }),
  });
  if (!r.ok) throw new Error(`EmailJS ${r.status}`);
  return { ok: true };
}

// Aviso de novo cadastro de prestador para a equipe (adm@), pelo mesmo modelo do EmailJS.
// Vai só para a equipe; não manda nada ao prestador.
export function parametrosNovoCadastro(p) {
  const digitos = corta(p.whatsapp, 40).replace(/\D/g, '');
  const wa = digitos ? `https://wa.me/${digitos.startsWith('55') ? digitos : `55${digitos}`}` : '';
  return {
    nome: `[Resolve novo prestador] ${corta(p.nome, 120)}`,
    whatsapp: corta(p.whatsapp, 40),
    evento: 'Trancoso Resolve: novo cadastro de prestador',
    servicos: [corta(p.ocupacao, 60), corta(p.regiao, 60)].filter(Boolean).join(' | '),
    chegada: '',
    saida: '',
    pessoas: '',
    mensagem: corta(p.especialidades, 500),
    detalhes: [
      p.email ? `E-mail: ${corta(p.email, 120)}` : '',
      'Página: /CadastroNovo',
      'Falta aprovar o perfil para ele aparecer na busca.',
      wa ? `Abrir conversa: ${wa}` : '',
    ].filter(Boolean).join(' | '),
  };
}

export async function avisarNovoCadastro(p, { fetchFn = fetch, config = env } = {}) {
  const { VITE_EMAILJS_SERVICE_ID: s, VITE_EMAILJS_TEMPLATE_ID: t, VITE_EMAILJS_PUBLIC_KEY: k } = config;
  if (!s || !t || !k) return { ok: false };
  const r = await fetchFn('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service_id: s, template_id: t, user_id: k, template_params: parametrosNovoCadastro(p) }),
  });
  return { ok: r.ok };
}
