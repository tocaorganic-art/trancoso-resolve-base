// Regras puras do cliente de dados (sem Firebase), para testar sem rede.
// As coleções levam o prefixo resolve_ porque dividem o projeto toca-eventos com os outros sites.

// acesso:
//  publico   → qualquer pessoa lê; escreve só quem criou (created_by_id) ou admin
//  prestador → perfil público só aparece com verified=true; contato e documentos ficam em colPrivada
//  dono      → só quem criou lê e escreve (e admin)
//  pedido    → cliente que pediu (created_by_id) ou prestador do pedido (provider_user_id)
//  email     → leitura pelo dono do e-mail (user_email); escrita só admin
//  usuario   → resolve_usuarios/{uid}: a própria pessoa (e admin)
//  admin     → só admin
// desligada → depende de servidor (pagamento, IA, verificação, chat): fica para a fase 2.
export const ENTIDADES = {
  User: { col: 'resolve_usuarios', acesso: 'usuario' },
  ServiceProvider: { col: 'resolve_prestadores', colPrivada: 'resolve_prestadores_contato', acesso: 'prestador' },
  ServiceProviderPrivate: { col: 'resolve_prestadores_privado', acesso: 'dono' },
  ServiceListing: { col: 'resolve_servicos', acesso: 'publico' },
  ServiceReview: { col: 'resolve_avaliacoes', acesso: 'publico' },
  ProviderSchedule: { col: 'resolve_agenda', acesso: 'publico' },
  ServiceRequest: { col: 'resolve_pedidos', acesso: 'pedido' },
  Favorite: { col: 'resolve_favoritos', acesso: 'dono' },
  ClientProfile: { col: 'resolve_clientes', acesso: 'dono' },
  Transaction: { col: 'resolve_financeiro', acesso: 'dono' },
  Anuncio: { col: 'resolve_anuncios', acesso: 'dono' },
  Subscription: { col: 'resolve_assinaturas', acesso: 'email' },
  // Pedidos do formulário público (sem login). A coleção é do projeto toca-eventos e não leva prefixo.
  PedidoSite: { col: 'leads_resolve', acesso: 'admin' },
  Payment: { col: 'resolve_pagamentos', acesso: 'admin', desligada: true },
  Verificacao: { col: 'resolve_verificacoes', acesso: 'admin', desligada: true },
  AcompanhamentoVerificacao: { col: 'resolve_adm_acompanhamento', acesso: 'admin', desligada: true },
  ChatConversation: { col: 'resolve_conversas', acesso: 'admin', desligada: true },
  ChatMessage: { col: 'resolve_mensagens', acesso: 'admin', desligada: true },
};

// Qualquer outra entidade (métricas, campanha, SEO, leads antigos) vira coleção só de admin.
export function configEntidade(nome) {
  return ENTIDADES[nome] || { col: `resolve_adm_${nome}`, acesso: 'admin' };
}

// Campos que só admin muda (selo, nota, status de verificação).
export const CAMPOS_PROTEGIDOS_PRESTADOR = [
  'verified', 'rating', 'total_reviews', 'status_verificacao', 'relatorio_verificacao',
  'data_verificacao', 'status_verificacao_empresa', 'relatorio_verificacao_empresa',
];

export const CAMPOS_PROTEGIDOS_USUARIO = ['role', 'id', 'email', 'created_date', 'created_by', 'created_by_id'];

// O que pode aparecer para qualquer visitante. O resto vai para a coleção de contato,
// que só o dono e o admin leem.
export const CAMPOS_PUBLICOS_PRESTADOR = [
  'full_name', 'photo_url', 'cover_photo_url', 'occupation', 'bio', 'experience_years',
  'specialties', 'price_range', 'rates', 'rating', 'total_reviews', 'verified',
  'status_verificacao', 'portfolio_images', 'availability', 'tipo_pessoa',
  'tem_ponto_fisico_em_trancoso', 'nome_fantasia', 'payment_methods', 'coverage_radius_km',
  'created_date', 'updated_date', 'created_by_id',
];

export const CAMPOS_SENSIVEIS = [
  'cpf', 'cnpj', 'data_nascimento', 'nome_mae', 'phone', 'email', 'created_by',
  'verification_document_url', 'full_body_photo_url',
];

export function separarPrestador(dados = {}) {
  const publico = {};
  const privado = {};
  for (const [k, v] of Object.entries(dados)) {
    if (k === 'location' && v && typeof v === 'object') {
      publico.location = { city: v.city ?? null, neighborhood: v.neighborhood ?? null };
      privado.location = v;
    } else if (CAMPOS_PUBLICOS_PRESTADOR.includes(k)) {
      publico[k] = v;
    } else {
      privado[k] = v;
    }
  }
  return { publico, privado };
}

export function juntarPrestador(publico = {}, privado = null) {
  if (!privado) return publico;
  const { created_by_id: _a, updated_date: _b, ...resto } = privado;
  return { ...publico, ...resto, location: privado.location || publico.location, id: publico.id };
}

export function prestadorPublico(p = {}) {
  return {
    id: p.id,
    full_name: p.full_name,
    photo_url: p.photo_url,
    cover_photo_url: p.cover_photo_url,
    occupation: p.occupation,
    bio: p.bio,
    experience_years: p.experience_years,
    specialties: p.specialties,
    price_range: p.price_range,
    rates: p.rates,
    rating: p.rating,
    total_reviews: p.total_reviews,
    verified: p.verified,
    status_verificacao: p.status_verificacao,
    portfolio_images: p.portfolio_images,
    location: { city: p.location?.city || null, neighborhood: p.location?.neighborhood || null },
    availability: p.availability,
    tipo_pessoa: p.tipo_pessoa,
    tem_ponto_fisico_em_trancoso: p.tem_ponto_fisico_em_trancoso,
    has_active_subscription: false,
  };
}

export function ehPrestadorDeTeste(p) {
  if (!p) return false;
  if (String(p.full_name || '').toLowerCase().includes('teste')) return true;
  return false;
}

// Remove undefined (o Firestore recusa) sem mexer no resto.
export function limpar(valor) {
  if (Array.isArray(valor)) return valor.filter((v) => v !== undefined).map(limpar);
  if (valor && typeof valor === 'object' && !(valor instanceof Date)) {
    const out = {};
    for (const [k, v] of Object.entries(valor)) if (v !== undefined) out[k] = limpar(v);
    return out;
  }
  return valor;
}

// Igualdades simples vão para a consulta do Firestore; o resto é filtrado no navegador.
export function filtroLocal(onde = {}) {
  const iguais = {};
  const checagens = [];
  for (const [k, v] of Object.entries(onde)) {
    if (v === undefined) continue;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      checagens.push((d) => compararOperadores(d[k], v));
    } else if (Array.isArray(v)) {
      checagens.push((d) => v.includes(d[k]));
    } else {
      iguais[k] = v;
    }
  }
  return { iguais, locais: (d) => checagens.every((c) => c(d)) };
}

function compararOperadores(valor, ops) {
  return Object.entries(ops).every(([op, alvo]) => {
    switch (op) {
      case '$in': return Array.isArray(alvo) && alvo.includes(valor);
      case '$nin': return Array.isArray(alvo) && !alvo.includes(valor);
      case '$ne': return valor !== alvo;
      case '$gt': return valor > alvo;
      case '$gte': return valor >= alvo;
      case '$lt': return valor < alvo;
      case '$lte': return valor <= alvo;
      default: return true;
    }
  });
}

// "-created_date" = mais novo primeiro. Vazios vão para o fim.
export function ordenar(lista = [], sort) {
  if (!sort || typeof sort !== 'string') return lista;
  const desc = sort.startsWith('-');
  const campo = desc ? sort.slice(1) : sort;
  return [...lista].sort((a, b) => {
    const va = a?.[campo];
    const vb = b?.[campo];
    const vaVazio = va === undefined || va === null || va === '';
    const vbVazio = vb === undefined || vb === null || vb === '';
    if (vaVazio && vbVazio) return 0;
    if (vaVazio) return 1;
    if (vbVazio) return -1;
    if (va < vb) return desc ? 1 : -1;
    if (va > vb) return desc ? -1 : 1;
    return 0;
  });
}

// Só deixa ir para caminhos do próprio site (evita redirecionar para fora depois do login).
export function caminhoSeguro(url) {
  if (!url || typeof url !== 'string') return '/';
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://www.trancosoresolve.com.br';
    const u = new URL(url, base);
    if (u.origin !== base) return '/';
    return `${u.pathname}${u.search}${u.hash}` || '/';
  } catch {
    return '/';
  }
}

const MENSAGENS = {
  'auth/invalid-credential': ['E-mail ou senha incorretos. Tente novamente.', 401],
  'auth/wrong-password': ['E-mail ou senha incorretos. Tente novamente.', 401],
  'auth/user-not-found': ['E-mail ou senha incorretos. Tente novamente.', 401],
  'auth/invalid-email': ['Esse e-mail não parece válido.', 400],
  'auth/email-already-in-use': ['Já existe uma conta com este e-mail. Entre ou recupere a senha.', 409],
  'auth/weak-password': ['A senha precisa ter pelo menos 6 caracteres.', 400],
  'auth/too-many-requests': ['Muitas tentativas seguidas. Espere alguns minutos e tente de novo.', 429],
  'auth/network-request-failed': ['Sem conexão. Confira a internet e tente de novo.', 503],
  'auth/popup-closed-by-user': ['A janela do Google foi fechada antes de terminar.', 400],
  'auth/cancelled-popup-request': ['A janela do Google foi fechada antes de terminar.', 400],
  'auth/popup-blocked': ['O navegador bloqueou a janela do Google. Libere pop-ups e tente de novo.', 400],
  'auth/unauthorized-domain': ['O login com Google ainda não foi liberado para este endereço.', 403],
  'auth/requires-recent-login': ['Por segurança, entre de novo e repita a ação.', 401],
  'auth/expired-action-code': ['O link expirou. Peça um novo.', 400],
  'auth/invalid-action-code': ['O link não vale mais. Peça um novo.', 400],
  'auth/operation-not-allowed': ['Esse tipo de login ainda não foi ativado.', 503],
  'permission-denied': ['Você não tem permissão para isso.', 403],
  'unavailable': ['Sem conexão com o servidor. Tente de novo em instantes.', 503],
  'not-found': ['Não encontrado.', 404],
};

export function traduzirErro(err) {
  const code = err?.code || '';
  if (MENSAGENS[code]) return { message: MENSAGENS[code][0], status: MENSAGENS[code][1] };
  if (typeof err?.status === 'number') return { message: err.message || 'Algo deu errado.', status: err.status };
  return { message: 'Algo deu errado. Tente de novo.', status: 500 };
}

// Só entra na vitrine o serviço de prestador que o admin aprovou.
export function servicosDeAprovados(servicos = [], prestadores = []) {
  const aprovados = new Set(
    prestadores.filter((p) => p?.verified === true && !ehPrestadorDeTeste(p)).map((p) => p.id),
  );
  return servicos.filter((s) => aprovados.has(s.provider_id));
}

// Pedidos antigos foram gravados sem situação e sumiam da agenda do prestador.
export function pedidoComStatus(pedido) {
  return pedido?.status ? pedido : { ...pedido, status: 'Pendente' };
}
