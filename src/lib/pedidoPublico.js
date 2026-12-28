// Pedido público do site (cliente ou prestador): grava no Firestore e avisa a equipe pelo EmailJS.
// Sem backend próprio: o Firestore só aceita criar documentos em leads_resolve com os campos abaixo
// (regras no projeto toca-eventos) e o e-mail sai pela mesma conta do EmailJS do Trancoso Eventos.
// Variáveis públicas por natureza (vão para o navegador), configuradas no Vercel:
// VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_API_KEY, VITE_EMAILJS_SERVICE_ID,
// VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY.

const env = import.meta.env || {};
const corta = (v, n) => (v == null ? '' : String(v).trim().slice(0, n));

export function montarPedido(dados, agora = new Date(), pagina = '') {
  const tipo = dados.type === 'prestador' ? 'prestador' : 'cliente';
  const extras = [
    dados.email ? `E-mail: ${dados.email}` : '',
    dados.notes_extra || '',
  ].filter(Boolean).join('\n');
  const mensagem = [corta(dados.message, 1000), extras].filter(Boolean).join('\n\n');
  return {
    nome: corta(dados.name, 120),
    whatsapp: corta(dados.phone, 40),
    servico: corta(dados.service_interest || dados.category_interest, 120),
    cidade: corta(dados.location, 120),
    mensagem: mensagem.slice(0, 1000),
    pagina: corta(pagina, 200),
    status: 'novo',
    origem: `resolve:${tipo}:${corta(dados.source || 'site', 80)}`,
    criadoEm: agora,
  };
}

function valorFirestore(v) {
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  return { stringValue: String(v) };
}

export function camposFirestore(pedido) {
  return Object.fromEntries(
    Object.entries(pedido)
      .filter(([, v]) => v !== '' && v != null)
      .map(([k, v]) => [k, valorFirestore(v)]),
  );
}

export function parametrosEmail(pedido) {
  const digitos = pedido.whatsapp.replace(/\D/g, '');
  const wa = digitos ? `https://wa.me/${digitos.startsWith('55') ? digitos : `55${digitos}`}` : '';
  return {
    nome: `[Resolve] ${pedido.nome}`,
    whatsapp: pedido.whatsapp,
    evento: 'Trancoso Resolve',
    servicos: [pedido.servico, pedido.cidade].filter(Boolean).join(' | '),
    chegada: '',
    saida: '',
    pessoas: '',
    mensagem: pedido.mensagem,
    detalhes: [
      `Tipo: ${pedido.origem.split(':')[1] || 'cliente'}`,
      `Origem: ${pedido.origem}`,
      pedido.pagina ? `Página: ${pedido.pagina}` : '',
      wa ? `Abrir conversa: ${wa}` : '',
    ].filter(Boolean).join(' | '),
  };
}

export async function enviarPedidoPublico(dados, { fetchFn = fetch, config = env, pagina } = {}) {
  // Robô preencheu o campo escondido: finge sucesso e não grava nada.
  if (dados.website) return { ok: true, ignorado: true };
  const projeto = config.VITE_FIREBASE_PROJECT_ID;
  const chave = config.VITE_FIREBASE_API_KEY;
  if (!projeto || !chave) throw new Error('Firebase não configurado');

  const caminho = pagina ?? (typeof window !== 'undefined' ? window.location.pathname : '');
  const pedido = montarPedido(dados, new Date(), caminho);
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projeto)}/databases/(default)/documents/leads_resolve?key=${encodeURIComponent(chave)}`;
  const r = await fetchFn(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: camposFirestore(pedido) }),
  });
  if (!r.ok) throw new Error(`Firestore ${r.status}`);

  // O aviso por e-mail não pode derrubar o pedido que já foi gravado.
  let email = 'email_nao_configurado';
  const { VITE_EMAILJS_SERVICE_ID: s, VITE_EMAILJS_TEMPLATE_ID: t, VITE_EMAILJS_PUBLIC_KEY: k } = config;
  if (s && t && k) {
    try {
      const re = await fetchFn('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: s, template_id: t, user_id: k, template_params: parametrosEmail(pedido) }),
      });
      email = re.ok ? 'email_ok' : `email_erro_${re.status}`;
    } catch {
      email = 'email_erro_rede';
    }
  }
  return { ok: true, email };
}
