// Título e descrição das páginas /servicos/profissao-cidade.
// Fonte única: usada pelo prerender (HTML bruto) e pela página React.
// Sem promessa de profissional: o cliente pede orçamento de graça e o
// prestador é convidado a se cadastrar (grátis até 12/01/2027, depois R$ 59,99/mês, sem comissão).

export const CIDADES = {
  trancoso: { nome: 'Trancoso', area: 'Trancoso, Bahia' },
  caraiva: { nome: 'Caraíva', area: 'Caraíva, Bahia' },
  'arraial-dajuda': { nome: "Arraial d'Ajuda", area: "Arraial d'Ajuda, Bahia" },
  'porto-seguro': { nome: 'Porto Seguro', area: 'Porto Seguro, Bahia' },
};

// artigo: "um" ou "uma", usado na frase do prestador ("Você é diarista?").
export const PROFISSOES = {
  diarista: { titulo: 'Diarista', frase: 'diarista', foco: 'limpeza de casas, villas e pousadas' },
  eletricista: { titulo: 'Eletricista', frase: 'eletricista', foco: 'instalações e reparos elétricos' },
  piscineiro: { titulo: 'Piscineiro', frase: 'piscineiro', foco: 'limpeza e manutenção de piscinas' },
  chef: { titulo: 'Chef', frase: 'chef ou cozinheiro', foco: 'jantares, eventos e temporadas' },
  cozinheiro: { titulo: 'Chef e cozinheiro', frase: 'chef ou cozinheiro', foco: 'jantares, eventos e temporadas' },
  dj: { titulo: 'DJ', frase: 'DJ', foco: 'casamentos, festas e eventos' },
  jardineiro: { titulo: 'Jardineiro', frase: 'jardineiro', foco: 'jardins e paisagismo' },
  pedreiro: { titulo: 'Pedreiro', frase: 'pedreiro', foco: 'reformas e obras' },
  pintor: { titulo: 'Pintor', frase: 'pintor', foco: 'pintura interna e externa' },
  encanador: { titulo: 'Encanador', frase: 'encanador', foco: 'reparos e instalações hidráulicas' },
  seguranca: { titulo: 'Segurança', frase: 'profissional de segurança', foco: 'eventos e residências' },
  motorista: { titulo: 'Motorista', frase: 'motorista', foco: 'traslados e passeios' },
};

export const OFERTA_PRESTADOR = 'Cadastro grátis até 12/01/2027; depois R$ 59,99 por mês, sem comissão.';

function descricao(frase, cidade) {
  const longa = `Precisa de ${frase} em ${cidade}? Peça orçamento grátis. Você é ${frase}? Cadastre-se como prestador: grátis até 12/01/2027, sem comissão.`;
  if (longa.length <= 160) return longa;
  return `Precisa de ${frase} em ${cidade}? Peça orçamento grátis. Prestador? Cadastre-se: grátis até 12/01/2027, sem comissão.`;
}

// Páginas fora do padrão profissão-cidade (bairros): mantêm texto próprio.
export function metaServico(slug) {
  const m = /^(diarista|eletricista|piscineiro|chef|cozinheiro|dj|jardineiro|pedreiro|pintor|encanador|seguranca|motorista)-(trancoso|caraiva|arraial-dajuda|porto-seguro)$/.exec(slug);
  if (!m) return null;
  const prof = PROFISSOES[m[1]];
  const cidade = CIDADES[m[2]];
  return {
    title: `${prof.titulo} em ${cidade.nome} | Trancoso Resolve`,
    description: descricao(prof.frase, cidade.nome),
    h1: `${prof.titulo} em ${cidade.nome}`,
    profissao: prof,
    cidade,
  };
}

export const SLUGS_PROFISSAO_CIDADE = [
  'diarista', 'eletricista', 'piscineiro', 'chef', 'dj',
].flatMap((p) => Object.keys(CIDADES).map((c) => `${p}-${c}`));
