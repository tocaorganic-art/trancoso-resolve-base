// Vitrine estática do Trancoso Resolve: gera HTML puro a partir dos textos das páginas de serviço do app.
// Sem dependências, sem servidor. Uso: node static-site/build.mjs  (saída em static-site/dist)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..');
const SAIDA = process.env.VITRINE_SAIDA || join(AQUI, 'dist'); // os testes geram em pasta temporária
const BASE = 'https://www.trancosoresolve.com.br';
export const WHATSAPP_LINK = 'https://wa.me/message/LTYBBLZ3AAIHO1';
const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';
const ICONE_WA = (cor = '#FFFFFF') => `<svg viewBox="0 0 24 24" width="20" height="20" role="img" aria-label="WhatsApp" fill="${cor}"><path d="${WA_PATH}"/></svg>`;

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// JSON-LD dentro de <script>: impede fechar a tag por dentro
export const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');

// Lê os atributos do <ServicoLocalPage ...> (strings e {expressões literais}) sem depender de Babel
export function lerProps(fonte) {
  const ini = fonte.indexOf('<ServicoLocalPage');
  if (ini < 0) return null;
  let i = ini + '<ServicoLocalPage'.length;
  const props = {};
  while (i < fonte.length) {
    while (/\s/.test(fonte[i])) i++;
    if (fonte[i] === '/' || fonte[i] === '>') break;
    let nome = '';
    while (/[A-Za-z0-9_]/.test(fonte[i])) nome += fonte[i++];
    if (!nome || fonte[i] !== '=') return null;
    i++;
    if (fonte[i] === '"') {
      const fim = fonte.indexOf('"', i + 1);
      props[nome] = fonte.slice(i + 1, fim);
      i = fim + 1;
    } else if (fonte[i] === '{') {
      let prof = 0, j = i, aspa = '';
      for (; j < fonte.length; j++) {
        const c = fonte[j];
        if (aspa) {
          if (c === '\\') j++;
          else if (c === aspa) aspa = '';
        } else if (c === '"' || c === "'" || c === '`') aspa = c;
        else if (c === '{') prof++;
        else if (c === '}' && --prof === 0) break;
      }
      props[nome] = new Function(`return (${fonte.slice(i + 1, j)})`)();
      i = j + 1;
    } else return null;
  }
  return props;
}

const CIDADES = { Trancoso: 'Trancoso', PortoSeguro: 'Porto Seguro', Caraiva: 'Caraíva', ArraialDajuda: "Arraial d'Ajuda", Quadrado: 'Quadrado de Trancoso', RioVerde: 'Rio Verde', Pitinga: 'Pitinga' };

export function carregarServicos(dirServicos) {
  return readdirSync(dirServicos).filter((f) => f.endsWith('.jsx')).sort().map((arq) => {
    const props = lerProps(readFileSync(join(dirServicos, arq), 'utf8'));
    if (!props) throw new Error(`Não consegui ler ${arq}`);
    const slug = new URL(props.canonicalUrl).pathname.replace(/^\/servicos\//, '');
    return { arq, slug, ...props };
  });
}

const CSS_LINK = '<link rel="stylesheet" href="/site.css">';

function cabecalho() {
  return `<header class="topo"><a class="marca" href="/"><img src="/brand/tr-lockup-horizontal-positivo.svg" alt="Trancoso Resolve" height="40"></a>
<nav><a href="/#servicos">Serviços</a><a href="https://trancosoeventos.com.br" rel="noopener">Réveillon</a><a class="btn btn-wa" href="${WHATSAPP_LINK}" target="_blank" rel="noopener noreferrer">${ICONE_WA()} WhatsApp</a></nav></header>`;
}

function rodape() {
  return `<footer class="rodape"><p>Trancoso Resolve, Trancoso, Bahia. A gente resolve.</p>
<p><a href="https://trancosoeventos.com.br/privacidade" rel="noopener">Privacidade</a></p></footer>`;
}

export function formulario(servicos, { servicoPadrao = '', cidadePadrao = '', pagina = '/', botao = 'Pedir orçamento' } = {}) {
  const opServ = ['<option value="">Escolha o serviço</option>', ...servicos.map((s) => `<option${s === servicoPadrao ? ' selected' : ''}>${esc(s)}</option>`)].join('');
  const opCid = ['<option value="">Escolha o local</option>', ...Object.values(CIDADES).map((c) => `<option${c === cidadePadrao ? ' selected' : ''}>${esc(c)}</option>`)].join('');
  return `<form id="lead" class="form" data-pagina="${esc(pagina)}" novalidate>
<input type="text" name="site" tabindex="-1" autocomplete="off" aria-hidden="true" class="armadilha">
<label>Seu nome<input name="nome" required maxlength="120" autocomplete="name"></label>
<label>WhatsApp<input name="whatsapp" required maxlength="40" inputmode="tel" autocomplete="tel"></label>
<label>Serviço<select name="servico">${opServ}</select></label>
<label>Local<select name="cidade">${opCid}</select></label>
<label class="larga">Conte o que você precisa<textarea name="mensagem" maxlength="1000" rows="3"></textarea></label>
<button class="btn btn-main" type="submit">${esc(botao)}</button>
<p class="aviso" id="lead-msg" role="status"></p>
<p class="mini">Ao enviar, você concorda com a <a href="https://trancosoeventos.com.br/privacidade" rel="noopener">política de privacidade</a>.</p>
</form>
<div class="ok" id="lead-ok" hidden><p>Pedido enviado. A gente fala com você.</p><a class="btn btn-wa" href="${WHATSAPP_LINK}" target="_blank" rel="noopener noreferrer">${ICONE_WA()} Falar agora no WhatsApp</a></div>`;
}

export function pagina({ titulo, descricao, canonical, corpo, schema = [], robots = 'index,follow' }) {
  const ld = schema.map((s) => `<script type="application/ld+json">${jsonLd(s)}</script>`).join('\n');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)}</title><meta name="description" content="${esc(descricao)}"><link rel="canonical" href="${esc(canonical)}"><meta name="robots" content="${robots}">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(descricao)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:type" content="website"><meta property="og:image" content="${BASE}/brand/tr-og-link-1200x630.png">
<link rel="icon" href="/brand/tr-casa-favicon-simplificado.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/Nunito.woff2" as="font" type="font/woff2" crossorigin>${CSS_LINK}${ld}</head>
<body>${cabecalho()}<main>${corpo}</main>${rodape()}<script src="/config.js"></script><script src="/form.js" defer></script></body></html>`;
}

export function paginaServico(s, todosServicos) {
  const categorias = [...new Set(todosServicos.map((x) => x.category))];
  const corpo = `<section class="hero"><p class="eyebrow">${esc(s.locationLabel)}</p><h1>${esc(s.h1)}</h1><p class="lead">${esc(s.intro)}</p>
<a class="btn btn-wa" href="${WHATSAPP_LINK}" target="_blank" rel="noopener noreferrer">${ICONE_WA()} Chamar no WhatsApp</a></section>
<section class="bloco"><h2>${esc(s.servicesTitle)}</h2><ul class="lista">${(s.services || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
<section class="bloco"><h2>${esc(s.howTitle)}</h2><p>${esc(s.howText)}</p></section>
<section class="bloco cta"><h2>${esc(s.ctaButton)}</h2><p>${esc(s.cta)}</p>${formulario(categorias, { servicoPadrao: s.category, cidadePadrao: s.locationLabel.split(',')[0], pagina: `/servicos/${s.slug}`, botao: s.ctaButton })}</section>
<section class="bloco">${(s.seoText || []).map((t) => `<p>${esc(t)}</p>`).join('')}</section>
${s.faqData?.length ? `<section class="bloco"><h2>Perguntas frequentes</h2>${s.faqData.map((f) => `<details><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`).join('')}</section>` : ''}`;
  const schema = [s.schemaData].filter(Boolean);
  if (s.faqData?.length) schema.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: s.faqData.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) });
  return pagina({ titulo: s.title, descricao: s.metaDescription, canonical: s.canonicalUrl, corpo, schema });
}

export function paginaHome(servicos) {
  const categorias = [...new Set(servicos.map((x) => x.category))];
  const porLocal = {};
  for (const s of servicos) (porLocal[s.locationLabel] ||= []).push(s);
  const blocos = Object.entries(porLocal).map(([local, lista]) => `<div class="local"><h3>${esc(local)}</h3><ul>${lista.map((s) => `<li><a href="/servicos/${esc(s.slug)}">${esc(s.serviceLabel ? s.serviceLabel : s.category)}${esc(' ')}<span>${esc(s.category)}</span></a></li>`).join('')}</ul></div>`).join('');
  const corpo = `<section class="hero"><p class="eyebrow">Trancoso, Bahia</p><h1>Encontre quem resolve, pertinho de você.</h1><p class="lead">Serviços para villas, pousadas e casas de temporada em Trancoso e região.</p>
<a class="btn btn-wa" href="${WHATSAPP_LINK}" target="_blank" rel="noopener noreferrer">${ICONE_WA()} Chamar no WhatsApp</a> <a class="btn btn-sec" href="#pedido">Pedir orçamento</a></section>
<section class="bloco" id="servicos"><h2>Serviços por local</h2><div class="locais">${blocos}</div></section>
<section class="bloco"><h2>Réveillon em Trancoso</h2><p>Ingressos, casas, festa em casa e transfer: veja tudo em <a href="https://trancosoeventos.com.br" rel="noopener">trancosoeventos.com.br</a>.</p></section>
<section class="bloco cta" id="pedido"><h2>Pedir orçamento</h2><p>Conte o que você precisa e a gente fala com você.</p>${formulario(categorias, { pagina: '/' })}</section>`;
  const schema = [{ '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'Trancoso Resolve', url: BASE, areaServed: 'Trancoso, BA' }];
  return pagina({ titulo: 'Trancoso Resolve | Serviços em Trancoso, Bahia', descricao: 'Diarista, eletricista, piscineiro, chef e mais em Trancoso, Arraial d\'Ajuda, Porto Seguro e Caraíva. Peça orçamento.', canonical: BASE + '/', corpo, schema });
}

export function lerEnv(arquivo) {
  const env = {};
  if (!existsSync(arquivo)) return env;
  for (const linha of readFileSync(arquivo, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
  return env;
}

export function construir() {
  const servicos = carregarServicos(join(RAIZ, 'src/pages/servicos'));
  rmSync(SAIDA, { recursive: true, force: true });
  mkdirSync(join(SAIDA, 'servicos'), { recursive: true });
  mkdirSync(join(SAIDA, 'brand'), { recursive: true });
  mkdirSync(join(SAIDA, 'fonts'), { recursive: true });
  for (const f of readdirSync(join(RAIZ, 'public/brand'))) copyFileSync(join(RAIZ, 'public/brand', f), join(SAIDA, 'brand', f));
  copyFileSync(join(RAIZ, 'src/styles/brand/fonts/Nunito-VariableFont_wght.woff2'), join(SAIDA, 'fonts/Nunito.woff2'));
  copyFileSync(join(AQUI, 'site.css'), join(SAIDA, 'site.css'));
  copyFileSync(join(AQUI, 'form.js'), join(SAIDA, 'form.js'));
  writeFileSync(join(SAIDA, 'index.html'), paginaHome(servicos));
  for (const s of servicos) {
    mkdirSync(join(SAIDA, 'servicos', s.slug), { recursive: true });
    writeFileSync(join(SAIDA, 'servicos', s.slug, 'index.html'), paginaServico(s, servicos));
  }
  writeFileSync(join(SAIDA, '404.html'), pagina({ titulo: 'Página não encontrada | Trancoso Resolve', descricao: 'Página não encontrada.', canonical: BASE + '/', robots: 'noindex', corpo: '<section class="hero"><h1>Essa página não existe.</h1><p class="lead">Volte para o início e encontre quem resolve.</p><a class="btn btn-main" href="/">Ir para o início</a></section>' }));
  const env = { ...lerEnv(join(AQUI, '.env.local')), ...process.env };
  const cfg = { projectId: env.VITE_FIREBASE_PROJECT_ID || '', apiKey: env.VITE_FIREBASE_API_KEY || '', emailjs: { serviceId: env.VITE_EMAILJS_SERVICE_ID || '', templateId: env.VITE_EMAILJS_TEMPLATE_ID || '', publicKey: env.VITE_EMAILJS_PUBLIC_KEY || '' }, whatsapp: WHATSAPP_LINK };
  writeFileSync(join(SAIDA, 'config.js'), `window.RESOLVE_CFG=${JSON.stringify(cfg)};`);
  const urls = [BASE + '/', ...servicos.map((s) => s.canonicalUrl)];
  writeFileSync(join(SAIDA, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(join(SAIDA, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
  return { paginas: servicos.length + 1, configurado: Boolean(cfg.projectId && cfg.apiKey) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = construir();
  // Sem estas variáveis o formulário publicado recusa todo pedido: não deixar o build passar em silêncio.
  if (!r.configurado && !process.argv.includes('--sem-firebase')) {
    console.error('ERRO: defina VITE_FIREBASE_PROJECT_ID e VITE_FIREBASE_API_KEY (static-site/.env.local). Para prévia sem formulário: --sem-firebase.');
    process.exit(1);
  }
  console.log(`Vitrine gerada: ${r.paginas} páginas. Firestore configurado: ${r.configurado ? 'sim' : 'NÃO'}.`);
}
