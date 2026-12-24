#!/usr/bin/env node
/**
 * prerender-head.js
 *
 * Gera arquivos HTML estáticos por rota com <title>, <meta description> e
 * <link rel="canonical"> próprios, injetados no dist/index.html de base.
 *
 * Resultado: crawlers recebem canonical correta no HTML bruto, sem precisar
 * executar JavaScript. O app React continua funcionando normalmente para
 * usuários (o JS sobrescreve o <head> após hidratação).
 *
 * Uso: node scripts/prerender-head.js
 * Requer: dist/index.html já existente (rodar após `npm run build`).
 */

import fs   from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { metaServico, OFERTA_PRESTADOR } from '../src/data/servicosMeta.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const BASE_URL = 'https://www.trancosoresolve.com.br';
const DIST_DIR = path.join(__dirname, '..', 'dist');

// Cada entrada = { path, title, description, ogTitle?, ogDescription?, noIndex? }
const ROUTES = [
  // ── Destinos principais ────────────────────────────────────────────────
  {
    path: '/trancoso',
    title: 'Serviços em Trancoso, BA | Trancoso Resolve',
    description: 'Peça orçamento grátis de diarista, eletricista, piscineiro, chef e DJ em Trancoso, Bahia. Prestador? Cadastre-se: grátis até 12/01/2027, sem comissão.',
  },
  {
    path: '/arraial-dajuda',
    title: "Serviços em Arraial d'Ajuda, BA | Trancoso Resolve",
    description: "Peça orçamento grátis de diarista, eletricista, piscineiro, chef e DJ em Arraial d'Ajuda. Prestador? Cadastre-se: grátis até 12/01/2027, sem comissão.",
  },
  {
    path: '/porto-seguro',
    title: 'Serviços em Porto Seguro, BA | Trancoso Resolve',
    description: 'Peça orçamento grátis de diarista, eletricista, piscineiro, chef e DJ em Porto Seguro. Prestador? Cadastre-se: grátis até 12/01/2027, sem comissão.',
  },
  {
    path: '/caraiva',
    title: 'Serviços em Caraíva, BA | Trancoso Resolve',
    description: 'Peça orçamento grátis de diarista, eletricista, piscineiro, chef e DJ em Caraíva. Prestador? Cadastre-se: grátis até 12/01/2027, sem comissão.',
  },

  // ── Páginas institucionais ─────────────────────────────────────────────
  {
    path: '/SejaPrestador',
    title: 'Seja Prestador | Trancoso Resolve | Ofereça Seus Serviços em Trancoso',
    description: 'Cadastre-se como prestador de serviços em Trancoso Resolve e conecte-se a clientes na Costa do Descobrimento. Crie seu perfil e comece a receber pedidos.',
  },
  {
    path: '/Planos',
    title: 'Planos para Prestadores | Comece a Receber Clientes Hoje | Trancoso Resolve',
    description: 'Escolha o plano ideal para seu negócio na Costa do Descobrimento e receba mais clientes com a vitrine da Trancoso Resolve.',
  },
  {
    path: '/Concierge',
    title: 'Concierge de Alto Padrão | Presencial em Todo o Brasil | Trancoso Resolve',
    description: 'Concierge 100% presencial de alto padrão em qualquer destino do Brasil: mansões e vilas exclusivas, aviação executiva e helicóptero, receptivo de aeroporto, chef particular, equipe de casa e eventos privados. Matriz em Trancoso, equipes presenciais em São Paulo, Rio de Janeiro e sob demanda. Atendimento em português, espanhol e inglês.',
  },
  {
    path: '/About',
    title: 'Sobre a Trancoso Resolve | Nossa rede na Costa do Descobrimento',
    description: 'Conheça a Trancoso Resolve, vitrine que conecta moradores, turistas e prestadores em Trancoso, Arraial, Porto Seguro e Caraíva.',
  },
  {
    path: '/Contact',
    title: 'Contato da Trancoso Resolve | Fale com a gente',
    description: 'Entre em contato com o Trancoso Resolve. Atendimento via WhatsApp, e-mail ou formulário para clientes e prestadores de serviço.',
  },
  {
    path: '/ServicosCategoria',
    title: 'Todos os Serviços em Trancoso | Trancoso Resolve',
    description: "Explore todas as categorias de serviço disponíveis em Trancoso, Arraial d'Ajuda e Porto Seguro: diaristas, eletricistas, piscineiros, jardineiros e muito mais.",
  },

  { path: '/Ajuda', title: 'Ajuda e Perguntas Frequentes | Trancoso Resolve', description: 'Ajuda para contratar profissionais da nossa rede, com disponibilidade confirmada por data.' },
  { path: '/AjudaFaq', title: 'Ajuda e Perguntas Frequentes | Trancoso Resolve', description: 'Ajuda para contratar profissionais da nossa rede, com disponibilidade confirmada por data.' },
  { path: '/ajuda', title: 'Ajuda e Perguntas Frequentes | Trancoso Resolve', description: 'Ajuda para contratar profissionais da nossa rede, com disponibilidade confirmada por data.' },
  { path: '/FAQ', title: 'Ajuda e Perguntas Frequentes | Trancoso Resolve', description: 'Ajuda para contratar profissionais da nossa rede, com disponibilidade confirmada por data.' },
  { path: '/faq', title: 'Ajuda e Perguntas Frequentes | Trancoso Resolve', description: 'Ajuda para contratar profissionais da nossa rede, com disponibilidade confirmada por data.' },
  { path: '/ComoFunciona', title: 'Como Funciona | Trancoso Resolve', description: 'Veja como contratar profissionais da nossa rede em Trancoso e na Costa do Descobrimento, com disponibilidade confirmada por data.' },
  { path: '/como-funciona', title: 'Como Funciona | Trancoso Resolve', description: 'Veja como contratar profissionais da nossa rede em Trancoso e na Costa do Descobrimento, com disponibilidade confirmada por data.' },
  { path: '/Seguranca', title: 'Segurança | Trancoso Resolve', description: 'Orientações de segurança para contratar profissionais da nossa rede, com disponibilidade confirmada por data.' },
  { path: '/Termos', title: 'Termos de Serviço | Trancoso Resolve', description: 'Termos de serviço da Trancoso Resolve.' },
  { path: '/TermosDeServico', title: 'Termos de Serviço | Trancoso Resolve', description: 'Termos de serviço da Trancoso Resolve.' },
  { path: '/TermosDeUso', title: 'Termos de Uso | Trancoso Resolve', description: 'Termos de uso da Trancoso Resolve.' },
  { path: '/termos-de-uso', title: 'Termos de Uso | Trancoso Resolve', description: 'Termos de uso da Trancoso Resolve.' },
  { path: '/Privacidade', title: 'Política de Privacidade | Trancoso Resolve', description: 'Política de privacidade da Trancoso Resolve.' },
  { path: '/PoliticaPrivacidade', title: 'Política de Privacidade | Trancoso Resolve', description: 'Política de privacidade da Trancoso Resolve.' },
  { path: '/politica-privacidade', title: 'Política de Privacidade | Trancoso Resolve', description: 'Política de privacidade da Trancoso Resolve.' },
  { path: '/PoliticaDevolucoes', title: 'Política de Devoluções | Trancoso Resolve', description: 'Política de devoluções e reembolsos da Trancoso Resolve para serviços contratados pela plataforma na Costa do Descobrimento, Bahia.' },
  { path: '/Home', title: 'Trancoso Resolve | Profissionais da nossa rede em Trancoso', description: 'Profissionais da nossa rede em Trancoso, com disponibilidade confirmada por data.' },
  { path: '/reveillon-trancoso-2027', title: 'Réveillon Trancoso 2027 | Trancoso Resolve', description: 'Réveillon Trancoso 2027, do ecossistema Toca Experience.' },
  { path: '/destinos/trancoso', title: 'Serviços em Trancoso | Trancoso Resolve', description: 'Profissionais da nossa rede em Trancoso, com disponibilidade confirmada por data.' },
  { path: '/destinos/arraial-dajuda', title: "Serviços em Arraial d'Ajuda | Trancoso Resolve", description: "Profissionais da nossa rede em Arraial d'Ajuda, com disponibilidade confirmada por data." },
  { path: '/destinos/porto-seguro', title: 'Serviços em Porto Seguro | Trancoso Resolve', description: 'Profissionais da nossa rede em Porto Seguro, com disponibilidade confirmada por data.' },
  { path: '/destinos/caraiva', title: 'Serviços em Caraíva | Trancoso Resolve', description: 'Profissionais da nossa rede em Caraíva, com disponibilidade confirmada por data.' },
  { path: '/PrestadorFundador', title: 'Prestador Fundador | Trancoso Resolve', description: 'Oferta de Natal: cadastre-se grátis até 12/01/2027, sem cartão.' },
  { path: '/prestador-fundador', title: 'Prestador Fundador | Trancoso Resolve', description: 'Oferta de Natal: cadastre-se grátis até 12/01/2027, sem cartão.' },
  {
    path: '/CadastroNovo',
    title: 'Cadastro | Trancoso Resolve',
    description: 'Crie sua conta na Trancoso Resolve com e-mail e senha. Profissionais da nossa rede, com disponibilidade confirmada por data.',
    noIndex: true,
  },
  {
    path: '/MeuPerfilPrestador',
    title: 'Meu Perfil de Prestador | Trancoso Resolve',
    description: 'Gerencie seu perfil de prestador na Trancoso Resolve.',
    noIndex: true,
  },
  {
    path: '/CadastroTipo',
    title: 'Cadastro | Trancoso Resolve',
    description: 'Crie sua conta na Trancoso Resolve com e-mail e senha.',
    noIndex: true,
  },
  {
    path: '/login',
    title: 'Entrar | Trancoso Resolve',
    description: 'Entre na Trancoso Resolve com e-mail e senha.',
    noIndex: true,
  },
  {
    path: '/register',
    title: 'Cadastrar | Trancoso Resolve',
    description: 'Crie sua conta na Trancoso Resolve com e-mail e senha.',
    noIndex: true,
  },
  // ── Serviços Trancoso ──────────────────────────────────────────────────
  {
    path: '/servicos/diarista-trancoso',
    title: 'Diarista em Trancoso, BA | Limpeza de Villas e Pousadas | Trancoso Resolve',
    description: 'Contrate diaristas da nossa rede em Trancoso, Bahia para limpeza de villas, pousadas e casas de temporada. Preço sob consulta pelo WhatsApp.',
  },
  {
    path: '/servicos/eletricista-trancoso',
    title: 'Eletricista em Trancoso, BA | Emergência e Instalações | Trancoso Resolve',
    description: 'Eletricistas da nossa rede em Trancoso para emergências, instalações e manutenção elétrica em residências, pousadas e villas. Atendimento rápido na Bahia.',
  },
  {
    path: '/servicos/piscineiro-trancoso',
    title: 'Piscineiro em Trancoso, BA | Limpeza e Manutenção | Trancoso Resolve',
    description: 'Serviço de limpeza e manutenção de piscinas em Trancoso, Bahia. Piscineiros da nossa rede para villas, pousadas e residências.',
  },
  {
    path: '/servicos/pedreiro-trancoso',
    title: 'Pedreiro em Trancoso, BA | Reformas e Construção | Trancoso Resolve',
    description: 'Pedreiros da nossa rede em Trancoso para reformas, construção e serviços gerais. Profissionais experientes na Costa do Descobrimento, Bahia.',
  },
  {
    path: '/servicos/pintor-trancoso',
    title: 'Pintor em Trancoso, BA | Pintura Interna e Externa | Trancoso Resolve',
    description: 'Pintores da nossa rede em Trancoso, Bahia, para pintura interna e externa de residências, villas, pousadas e casas de temporada.',
  },
  {
    path: '/servicos/jardineiro-trancoso',
    title: 'Jardineiro em Trancoso, BA | Paisagismo e Manutenção | Trancoso Resolve',
    description: 'Jardineiros especializados em Trancoso para paisagismo, poda e manutenção de jardins em villas, pousadas e residências da Bahia.',
  },
  {
    path: '/servicos/encanador-trancoso',
    title: 'Encanador em Trancoso, BA | Emergências e Instalações | Trancoso Resolve',
    description: 'Encanadores da nossa rede em Trancoso para emergências hidráulicas, instalações e manutenção. Atendimento rápido para villas, pousadas e residências.',
  },
  {
    path: '/servicos/chef-trancoso',
    title: 'Chef e Cozinheiro Particular em Trancoso, BA | Trancoso Resolve',
    description: 'Contrate chef ou cozinheiro particular em Trancoso, Bahia para jantares, eventos e temporadas. Profissionais experientes em culinária local e internacional.',
  },
  {
    path: '/servicos/seguranca-trancoso',
    title: 'Segurança Particular em Trancoso, BA | Eventos e Residências | Trancoso Resolve',
    description: 'Profissionais de segurança da nossa rede em Trancoso para eventos, residências e estabelecimentos. Costa do Descobrimento, Bahia.',
  },
  {
    path: '/servicos/motorista-trancoso',
    title: 'Motorista Particular em Trancoso, BA | Trancoso Resolve',
    description: 'Motoristas particulares da nossa rede em Trancoso para traslados, passeios e serviços de transporte na Costa do Descobrimento, Bahia.',
  },
  {
    path: '/servicos/dj-trancoso',
    title: 'DJ em Trancoso, BA | Eventos e Festas | Trancoso Resolve',
    description: 'Contrate DJs para festas, casamentos e eventos em Trancoso, Bahia. Profissionais com equipamentos completos e experiência no Quadrado de Trancoso.',
  },
  {
    path: '/servicos/dj-caraiva',
    title: 'x',
    description: 'x',
  },
  {
    path: '/servicos/dj-arraial-dajuda',
    title: 'x',
    description: 'x',
  },
  {
    path: '/servicos/dj-porto-seguro',
    title: 'x',
    description: 'x',
  },
  {
    path: '/servicos/quadrado-trancoso',
    title: 'Serviços no Quadrado de Trancoso | Trancoso Resolve',
    description: 'Peça orçamento grátis de serviços no Quadrado de Trancoso. Prestador do centro histórico? Cadastre-se: grátis até 12/01/2027, sem comissão.',
  },
  {
    path: '/servicos/rio-verde-trancoso',
    title: 'Serviços em Rio Verde, Trancoso | Trancoso Resolve',
    description: 'Peça orçamento grátis de serviços para casas e villas no Rio Verde, Trancoso. Prestador? Cadastre-se: grátis até 12/01/2027, sem comissão.',
  },
  {
    path: '/servicos/pitinga-trancoso',
    title: 'Serviços na Pitinga, Trancoso | Trancoso Resolve',
    description: 'Peça orçamento grátis de serviços na Praia da Pitinga, Trancoso. Prestador? Cadastre-se: grátis até 12/01/2027, sem comissão.',
  },

  // ── Serviços Arraial d'Ajuda ───────────────────────────────────────────
  {
    path: '/servicos/diarista-arraial-dajuda',
    title: "Diarista em Arraial d'Ajuda, BA | Trancoso Resolve",
    description: "Diaristas da nossa rede em Arraial d'Ajuda, Bahia para limpeza de pousadas, casas de temporada e villas. Preço sob consulta pelo WhatsApp.",
  },
  {
    path: '/servicos/eletricista-arraial-dajuda',
    title: "Eletricista em Arraial d'Ajuda, BA | Trancoso Resolve",
    description: "Eletricistas da nossa rede em Arraial d'Ajuda para instalações e emergências elétricas. Atendimento rápido a residências e pousadas.",
  },
  {
    path: '/servicos/piscineiro-arraial-dajuda',
    title: "Piscineiro em Arraial d'Ajuda, BA | Trancoso Resolve",
    description: "Limpeza e manutenção de piscinas em Arraial d'Ajuda, Bahia. Piscineiros da nossa rede, atendimento regular ou avulso.",
  },
  {
    path: '/servicos/cozinheiro-arraial-dajuda',
    title: "Cozinheiro e Chef em Arraial d'Ajuda, BA | Trancoso Resolve",
    description: "Chef e cozinheiro particular em Arraial d'Ajuda para jantares, eventos e temporadas.",
  },
  {
    path: '/servicos/jardineiro-arraial-dajuda',
    title: "Jardineiro em Arraial d'Ajuda, BA | Trancoso Resolve",
    description: "Jardineiros especializados em Arraial d'Ajuda para manutenção de jardins e paisagismo em pousadas e residências.",
  },
  {
    path: '/servicos/pedreiro-arraial-dajuda',
    title: "Pedreiro em Arraial d'Ajuda, BA | Trancoso Resolve",
    description: "Pedreiros da nossa rede em Arraial d'Ajuda para reformas, construção e serviços gerais de manutenção residencial.",
  },

  // ── Serviços Porto Seguro ──────────────────────────────────────────────
  {
    path: '/servicos/diarista-porto-seguro',
    title: 'Diarista em Porto Seguro, BA | Trancoso Resolve',
    description: 'Diaristas da nossa rede em Porto Seguro, Bahia, para limpeza de residências, pousadas, casas de temporada e estabelecimentos.',
  },
  {
    path: '/servicos/eletricista-porto-seguro',
    title: 'Eletricista em Porto Seguro, BA | Trancoso Resolve',
    description: 'Eletricistas da nossa rede em Porto Seguro, Bahia, para emergências, instalações e manutenção elétrica residencial e comercial.',
  },
  {
    path: '/servicos/piscineiro-porto-seguro',
    title: 'Piscineiro em Porto Seguro, BA | Trancoso Resolve',
    description: 'Limpeza e manutenção de piscinas em Porto Seguro, Bahia. Profissionais da nossa rede, atendimento residencial e empresarial.',
  },
  {
    path: '/servicos/cozinheiro-porto-seguro',
    title: 'Cozinheiro Particular em Porto Seguro, BA | Trancoso Resolve',
    description: 'Chef e cozinheiro particular em Porto Seguro para eventos, temporadas e jantares especiais.',
  },
  {
    path: '/servicos/jardineiro-porto-seguro',
    title: 'Jardineiro em Porto Seguro, BA | Trancoso Resolve',
    description: 'Jardineiros em Porto Seguro, Bahia, para manutenção de jardins, paisagismo, poda e cuidados com áreas verdes de casas e pousadas.',
  },
  {
    path: '/servicos/pedreiro-porto-seguro',
    title: 'Pedreiro em Porto Seguro, BA | Trancoso Resolve',
    description: 'Pedreiros da nossa rede em Porto Seguro para reformas, construção e serviços de manutenção.',
  },

  // ── Serviços Caraíva ───────────────────────────────────────────────────
  {
    path: '/servicos/diarista-caraiva',
    title: 'Diarista em Caraíva, BA | Trancoso Resolve',
    description: 'Diaristas da nossa rede em Caraíva, Bahia para limpeza de pousadas e residências de praia.',
  },
  {
    path: '/servicos/eletricista-caraiva',
    title: 'Eletricista em Caraíva, BA | Trancoso Resolve',
    description: 'Eletricistas em Caraíva para instalações e manutenção elétrica em residências e pousadas.',
  },
  {
    path: '/servicos/piscineiro-caraiva',
    title: 'Piscineiro em Caraíva, BA | Trancoso Resolve',
    description: 'Manutenção e limpeza de piscinas em Caraíva, Bahia. Profissionais disponíveis para residências e pousadas.',
  },
  {
    path: '/servicos/cozinheiro-caraiva',
    title: 'Cozinheiro em Caraíva, BA | Trancoso Resolve',
    description: 'Cozinheiro e chef particular em Caraíva para jantares e eventos. Especialistas em culinária da Costa do Descobrimento.',
  },
  {
    path: '/servicos/jardineiro-caraiva',
    title: 'Jardineiro em Caraíva, BA | Trancoso Resolve',
    description: 'Jardineiros em Caraíva para cuidado de jardins e áreas externas de pousadas e residências.',
  },
  {
    path: '/servicos/pedreiro-caraiva',
    title: 'Pedreiro em Caraíva, BA | Trancoso Resolve',
    description: 'Pedreiros em Caraíva para reformas e serviços de construção civil.',
  },

  // ── Destinos especiais ─────────────────────────────────────────────────
  {
    path: '/destinos/casamento-trancoso',
    title: 'Casamento em Trancoso, BA | Serviços e Fornecedores | Trancoso Resolve',
    description: 'Organize seu casamento em Trancoso com profissionais da nossa rede: DJs, cozinheiros, seguranças e serviços de limpeza. Casamentos inesquecíveis no Quadrado.',
  },
  {
    path: '/destinos/reveillon-trancoso',
    title: 'Réveillon em Trancoso, BA | Serviços e Profissionais | Trancoso Resolve',
    description: 'Profissionais para seu Réveillon em Trancoso: cozinheiros, DJs, seguranças e limpeza de villa. Festas inesquecíveis na Costa do Descobrimento.',
  },

  // ── Guias ─────────────────────────────────────────────────────────────
  {
    path: '/guides/morar-em-trancoso',
    title: 'Morar em Trancoso, BA | Guia Completo | Trancoso Resolve',
    description: 'Guia completo para quem quer morar em Trancoso, Bahia: serviços essenciais, infraestrutura, profissionais locais e dicas de quem vive no Quadrado.',
  },

  // ── Página de investidores (PRIVADA: noindex, mas com preview social bonito) ──
  {
    path: '/investidores',
    title: 'Trancoso Resolve | Tese de Investimento | Marketplace da Costa do Descobrimento',
    description: 'Marketplace de serviços locais em Trancoso, Porto Seguro, Arraial d\'Ajuda e Caraíva. Tese, plano de 18 meses, modelo financeiro e uso de recursos. Contato via formulário na página.',
    ogTitle: 'Trancoso Resolve | Tese de Investimento',
    ogDescription: 'Marketplace de serviços da nossa rede da Costa do Descobrimento (BA). Tese, plano 18 meses, calculadora financeira e roteiro de Q&A no link.',
    noIndex: true,
  },

  // ── Campanha regional ─────────────────────────────────────────────────
  {
    path: '/participar',
    title: 'Participe da Campanha Regional | Trancoso Resolve',
    description: 'Participe da campanha regional da Trancoso Resolve na Costa do Descobrimento. Moradores, empresários e prestadores conectados em uma vitrine digital oficial.',
  },
  {
    path: '/costa-do-descobrimento',
    title: 'Costa do Descobrimento | Trancoso Resolve',
    description: "Conheça a Costa do Descobrimento com a Trancoso Resolve. Serviços da nossa rede em Trancoso, Arraial d'Ajuda, Porto Seguro e Caraíva.",
  },
];

// ── Helpers ────────────────────────────────────────────────────────────────

function escapeForAttr(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectHead(html, route) {
  const padrao = route.path.startsWith('/servicos/') ? metaServico(route.path.replace('/servicos/', '')) : null;
  if (padrao) route = { ...route, title: padrao.title, description: padrao.description };
  const canonical = `${BASE_URL}${route.path}`;
  const title     = escapeForAttr(route.title);
  const desc      = escapeForAttr(route.description);
  const ogTitle   = escapeForAttr(route.ogTitle        || route.title);
  const ogDesc    = escapeForAttr(route.ogDescription  || route.description);

  let out = html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/,   `$1${desc}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/,         `$1${canonical}$2`)
    .replace(/(<link rel="alternate" hreflang="pt-BR" href=")[^"]*(")/, `$1${canonical}$2`)
    .replace(/(<link rel="alternate" hreflang="x-default" href=")[^"]*(")/, `$1${canonical}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/,    `$1${canonical}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/,  `$1${ogTitle}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/,  `$1${ogDesc}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${ogTitle}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${ogDesc}$2`);

  // Conteúdo estático por rota: H1, main, texto e links internos no HTML bruto.
  // O React substitui este bloco ao montar, sem mudar cadastro nem backend.
  const h1 = escapeForAttr(route.title.split('|')[0].trim());
  const ehServico = route.path.startsWith('/servicos/');
  const corpoServico = `<p>${desc}</p><p>Pedir orçamento é grátis para o cliente. Estamos montando a rede de prestadores desta região: se você presta este serviço, cadastre-se em <a href="/SejaPrestador">Seja prestador</a>. ${escapeForAttr(OFERTA_PRESTADOR)}</p>`;
  const staticMain = `<div id="root"><a href="#conteudo">Pular para o conteúdo</a><main id="conteudo"><h1>${h1}</h1>${ehServico ? corpoServico : `<p>${desc}</p><p>A Trancoso Resolve conecta você a profissionais da nossa rede em Trancoso, Arraial d'Ajuda, Porto Seguro e Caraíva, com disponibilidade confirmada para a data pedida antes da proposta. O preço é informado sob consulta pelo WhatsApp, sem valor publicado no site.</p>`}<nav aria-label="Páginas principais"><a href="/ServicosCategoria">Todos os serviços</a> <a href="/ComoFunciona">Como funciona</a> <a href="/SejaPrestador">Seja prestador</a> <a href="/trancoso">Serviços em Trancoso</a> <a href="/PoliticaPrivacidade">Política de Privacidade</a> <a href="/TermosDeServico">Termos de Serviço</a></nav></main></div>`;
  out = out.replace(/<div id=\"root\">[\s\S]*?<\/main>\s*<\/div>/, staticMain);

  // LocalBusiness e FAQ só na home: nas internas eles repetiam schema rico
  // em toda página e conflitavam com noindex em rotas como CadastroNovo.
  out = out.replace(/\s*<!-- Structured Data: LocalBusiness[\s\S]*?<\/script>/, '');
  out = out.replace(/\s*<!-- Structured Data: FAQ[\s\S]*?<\/script>/, '');
  if (route.noIndex) {
    out = out.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  }

  // Se a rota for privada (noIndex), sobrescreve a diretiva robots — mesmo assim
  // OG tags continuam funcionando (preview bonito no WhatsApp/LinkedIn/e-mail).
  if (route.noIndex) {
    if (/<meta name="robots" content="[^"]*"/.test(out)) {
      out = out.replace(/(<meta name="robots" content=")[^"]*(")/, `$1noindex, nofollow$2`);
    } else {
      out = out.replace(/<\/head>/, `  <meta name="robots" content="noindex, nofollow"/>\n</head>`);
    }
  }

  // JSON-LD Service para rotas /servicos/*
  if (route.path.startsWith('/servicos/')) {
    const serviceName = route.title.split(/[|—–-]/)[0].trim();
    let areaServed = 'Costa do Descobrimento, Bahia';
    if (route.path.includes('trancoso')) areaServed = 'Trancoso, Bahia';
    else if (route.path.includes('arraial-dajuda')) areaServed = "Arraial d'Ajuda, Bahia";
    else if (route.path.includes('porto-seguro')) areaServed = 'Porto Seguro, Bahia';
    else if (route.path.includes('caraiva')) areaServed = 'Caraíva, Bahia';

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: serviceName,
      provider: {
        '@type': 'Organization',
        '@id': 'https://www.trancosoresolve.com.br/#organization',
        name: 'Trancoso Resolve',
        url: 'https://www.trancosoresolve.com.br',
      },
      areaServed,
      url: canonical,
    };
    const jsonLdTag = `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n`;
    out = out.replace(/<\/head>/, `${jsonLdTag}</head>`);
  }

  return out;
}

function outputPath(routePath) {
  // '/trancoso'              → 'dist/trancoso.html'
  // '/servicos/diarista'     → 'dist/servicos/diarista.html'
  const segments = routePath.split('/').filter(Boolean);
  return path.join(DIST_DIR, ...segments) + '.html';
}

// ── Main ───────────────────────────────────────────────────────────────────

const indexPath = path.join(DIST_DIR, 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('✗ dist/index.html não encontrado. Execute `npm run build` antes.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(indexPath, 'utf-8');

// Casca do app para as rotas sem HTML próprio (regra geral do vercel.json).
// Com cleanUrls ligado, o Vercel não serve /index.html como destino de rewrite
// e essas rotas caíam no 404.html; uma cópia com outro nome resolve.
fs.writeFileSync(path.join(DIST_DIR, 'app.html'), baseHtml, 'utf-8');

let ok = 0;
let fail = 0;

for (const route of ROUTES) {
  try {
    const dest = outputPath(route.path);
    const dir  = path.dirname(dest);

    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(dest, injectHead(baseHtml, route), 'utf-8');

    console.log(`  ✓  ${route.path}`);
    ok++;
  } catch (err) {
    console.error(`  ✗  ${route.path} — ${err.message}`);
    fail++;
  }
}

console.log(`\nPrerender concluído: ${ok} rotas geradas${fail ? `, ${fail} erros` : ''}.`);
if (fail) process.exit(1);
