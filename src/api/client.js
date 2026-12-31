// Cliente de dados do Trancoso Resolve, no lugar do antigo SDK do Base44.
// Mantém o mesmo jeito de chamar (api.auth.me(), api.entities.X.filter(...)) para as telas
// não mudarem, mas tudo roda no Firebase grátis: login no Firebase Auth e dados no Firestore,
// com as permissões garantidas pelas regras em firestore.rules (bloco resolve_*).
import { carregarFirebase, marcarSessao, temSessaoMarcada } from './firebase.js';
import {
  ENTIDADES, configEntidade, CAMPOS_PROTEGIDOS_PRESTADOR, CAMPOS_PROTEGIDOS_USUARIO,
  separarPrestador, juntarPrestador, ordenar, limpar, filtroLocal, prestadorPublico,
  ehPrestadorDeTeste, caminhoSeguro, traduzirErro, servicosDeAprovados, pedidoComStatus,
} from './regras.js';

export { ENTIDADES };

export class ErroApi extends Error {
  constructor(message, status = 500, code = '') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const INDISPONIVEL = 'Este recurso está temporariamente fora do ar. A gente avisa quando voltar.';
const LIMITE_LEITURA = 1000;

async function fb() {
  return carregarFirebase();
}

function lancar(err) {
  if (err instanceof ErroApi) throw err;
  const t = traduzirErro(err);
  throw new ErroApi(t.message, t.status, err?.code || '');
}

// ── Usuário atual ─────────────────────────────────────────────────────────────

let perfilCache = null;

async function lerPerfil(f, u) {
  const { doc, getDoc, setDoc } = f.fsMod;
  const ref = doc(f.db, ENTIDADES.User.col, u.uid);
  const snap = await getDoc(ref);
  let dados = snap.exists() ? snap.data() : null;
  if (!dados) {
    const agora = new Date().toISOString();
    dados = {
      email: u.email || '',
      full_name: u.displayName || '',
      user_type: 'indefinido',
      role: 'user',
      created_date: agora,
      updated_date: agora,
    };
    await setDoc(ref, dados);
  }
  return {
    ...dados,
    id: u.uid,
    email: u.email || dados.email || '',
    full_name: dados.full_name || u.displayName || '',
    role: dados.role === 'admin' ? 'admin' : 'user',
    email_verified: Boolean(u.emailVerified),
  };
}

async function usuarioAtual({ obrigatorio = false } = {}) {
  if (!temSessaoMarcada()) {
    if (obrigatorio) throw new ErroApi('Você precisa entrar na sua conta.', 401);
    return null;
  }
  const f = await fb();
  const u = f.auth.currentUser;
  if (!u) {
    perfilCache = null;
    if (obrigatorio) throw new ErroApi('Você precisa entrar na sua conta.', 401);
    return null;
  }
  if (!perfilCache || perfilCache.id !== u.uid) perfilCache = await lerPerfil(f, u);
  return perfilCache;
}

function irPara(url) {
  if (typeof window !== 'undefined') window.location.href = url;
}

const auth = {
  async me() {
    try {
      return await usuarioAtual({ obrigatorio: true });
    } catch (err) {
      return lancar(err);
    }
  },

  async isAuthenticated() {
    try {
      return Boolean(await usuarioAtual());
    } catch {
      return false;
    }
  },

  async loginViaEmailPassword(email, password) {
    try {
      const f = await fb();
      await f.authMod.signInWithEmailAndPassword(f.auth, String(email).trim(), password);
      marcarSessao(true);
      perfilCache = null;
      return await usuarioAtual({ obrigatorio: true });
    } catch (err) {
      return lancar(err);
    }
  },

  // Cria a conta e manda o e-mail de confirmação do Firebase (link, não código).
  async register({ email, password, full_name } = {}) {
    try {
      const f = await fb();
      const cred = await f.authMod.createUserWithEmailAndPassword(f.auth, String(email).trim(), password);
      marcarSessao(true);
      if (full_name) await f.authMod.updateProfile(cred.user, { displayName: full_name });
      try {
        await f.authMod.sendEmailVerification(cred.user, { url: `${window.location.origin}/login` });
      } catch {
        // O e-mail de confirmação não impede o cadastro; dá para reenviar depois.
      }
      perfilCache = null;
      const perfil = await usuarioAtual({ obrigatorio: true });
      if (full_name && !perfil.full_name) await auth.updateMe({ full_name });
      return perfil;
    } catch (err) {
      return lancar(err);
    }
  },

  async resendVerificationEmail() {
    try {
      const f = await fb();
      if (!f.auth.currentUser) throw new ErroApi('Entre na sua conta para reenviar.', 401);
      await f.authMod.sendEmailVerification(f.auth.currentUser, { url: `${window.location.origin}/login` });
    } catch (err) {
      lancar(err);
    }
  },

  async loginWithProvider(provider = 'google', returnTo) {
    if (provider !== 'google') throw new ErroApi('Só o login com Google está disponível.', 400);
    try {
      const f = await fb();
      const prov = new f.authMod.GoogleAuthProvider();
      prov.setCustomParameters({ prompt: 'select_account' });
      await f.authMod.signInWithPopup(f.auth, prov);
      marcarSessao(true);
      perfilCache = null;
      const perfil = await usuarioAtual({ obrigatorio: true });
      if (returnTo) irPara(caminhoSeguro(returnTo));
      return perfil;
    } catch (err) {
      return lancar(err);
    }
  },

  async logout(redirectUrl) {
    try {
      if (temSessaoMarcada()) {
        const f = await fb();
        await f.authMod.signOut(f.auth);
      }
    } finally {
      marcarSessao(false);
      perfilCache = null;
      irPara(caminhoSeguro(redirectUrl || '/'));
    }
  },

  redirectToLogin(nextUrl) {
    const destino = caminhoSeguro(nextUrl || (typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/'));
    irPara(destino && destino !== '/' ? `/login?next=${encodeURIComponent(destino)}` : '/login');
  },

  async updateMe(dados = {}) {
    try {
      const atual = await usuarioAtual({ obrigatorio: true });
      const f = await fb();
      const { doc, setDoc } = f.fsMod;
      const limpo = limpar(dados);
      for (const k of CAMPOS_PROTEGIDOS_USUARIO) delete limpo[k];
      limpo.updated_date = new Date().toISOString();
      await setDoc(doc(f.db, ENTIDADES.User.col, atual.id), limpo, { merge: true });
      perfilCache = { ...atual, ...limpo };
      return perfilCache;
    } catch (err) {
      return lancar(err);
    }
  },

  async resetPasswordRequest(email) {
    try {
      const f = await fb();
      await f.authMod.sendPasswordResetEmail(f.auth, String(email).trim(), { url: `${window.location.origin}/login` });
    } catch (err) {
      // Não conta se o e-mail existe ou não: a tela mostra a mesma mensagem.
      if (err?.code === 'auth/user-not-found') return;
      lancar(err);
    }
  },

  async resetPassword({ resetToken, newPassword }) {
    try {
      const f = await fb();
      await f.authMod.confirmPasswordReset(f.auth, resetToken, newPassword);
    } catch (err) {
      lancar(err);
    }
  },

  async changePassword({ currentPassword, newPassword }) {
    try {
      const f = await fb();
      const u = f.auth.currentUser;
      if (!u) throw new ErroApi('Você precisa entrar na sua conta.', 401);
      const cred = f.authMod.EmailAuthProvider.credential(u.email, currentPassword);
      await f.authMod.reauthenticateWithCredential(u, cred);
      await f.authMod.updatePassword(u, newPassword);
    } catch (err) {
      lancar(err);
    }
  },

  // Apaga o login no Firebase. Os dados nas coleções são apagados antes, pela tela de exclusão.
  async deleteAccount() {
    try {
      const f = await fb();
      const u = f.auth.currentUser;
      if (!u) return;
      const { doc, deleteDoc } = f.fsMod;
      await deleteDoc(doc(f.db, ENTIDADES.User.col, u.uid)).catch(() => {});
      await f.authMod.deleteUser(u);
      marcarSessao(false);
      perfilCache = null;
    } catch (err) {
      lancar(err);
    }
  },
};

// ── Entidades (coleções do Firestore) ─────────────────────────────────────────

function nomeColecao(cfg) {
  return cfg.col;
}

async function escopo(cfg, onde) {
  // Devolve as condições extras que as regras exigem para a consulta, ou null quando
  // a pessoa não pode ver nada dessa coleção.
  const user = await usuarioAtual();
  const admin = user?.role === 'admin';
  const extras = {};
  const w = { ...onde };

  if (user && w.created_by && w.created_by === user.email) {
    delete w.created_by;
    extras.created_by_id = user.id;
  }

  switch (cfg.acesso) {
    case 'publico':
      return { onde: { ...w, ...extras }, user };
    case 'prestador':
      if (admin) return { onde: { ...w, ...extras }, user };
      if (extras.created_by_id || w.created_by_id === user?.id) return { onde: { ...w, ...extras }, user };
      return { onde: { ...w, verified: true }, user };
    case 'dono':
      if (!user) return null;
      if (admin && !extras.created_by_id) return { onde: { ...w, ...extras }, user };
      return { onde: { ...w, created_by_id: user.id }, user };
    case 'pedido':
      if (!user) return null;
      if (admin) return { onde: { ...w, ...extras }, user };
      if (w.provider_id || w.provider_user_id) return { onde: { ...w, provider_user_id: user.id }, user };
      return { onde: { ...w, created_by_id: user.id }, user };
    case 'email':
      if (!user) return null;
      if (admin) return { onde: { ...w, ...extras }, user };
      return { onde: { ...w, user_email: user.email }, user };
    case 'usuario':
      if (!user) return null;
      if (admin) return { onde: w, user };
      return { onde: { ...w, __id: user.id }, user };
    case 'admin':
      if (!admin) return null;
      return { onde: { ...w, ...extras }, user };
    default:
      return null;
  }
}

async function lerContatoPrestador(f, id) {
  const { doc, getDoc } = f.fsMod;
  try {
    const snap = await getDoc(doc(f.db, ENTIDADES.ServiceProvider.colPrivada, id));
    return snap.exists() ? snap.data() : null;
  } catch {
    return null;
  }
}

function repositorio(nome) {
  const cfg = configEntidade(nome);

  async function filter(onde = {}, sort, limite) {
    if (cfg.desligada) return [];
    try {
      const esc = await escopo(cfg, onde || {});
      if (!esc) return [];
      const f = await fb();
      const { collection, doc, getDoc, getDocs, query, where, limit } = f.fsMod;
      const col = nomeColecao(cfg);
      const { iguais, locais } = filtroLocal(esc.onde);
      let docs;

      const idUnico = iguais.id ?? iguais.__id;
      if (idUnico !== undefined) {
        const snap = await getDoc(doc(f.db, col, String(idUnico)));
        docs = snap.exists() ? [{ ...snap.data(), id: snap.id }] : [];
        delete iguais.id;
        delete iguais.__id;
        docs = docs.filter((d) => Object.entries(iguais).every(([k, v]) => d[k] === v));
      } else {
        const conds = Object.entries(iguais).map(([k, v]) => where(k, '==', v));
        const snap = await getDocs(query(collection(f.db, col), ...conds, limit(LIMITE_LEITURA)));
        docs = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
      }

      docs = docs.filter(locais);
      if (nome === 'ServiceRequest') docs = docs.map(pedidoComStatus);

      if (cfg.acesso === 'prestador') {
        const dono = esc.user && (esc.user.role === 'admin' || esc.onde.created_by_id === esc.user.id);
        if (dono) {
          docs = await Promise.all(docs.map(async (d) => juntarPrestador(d, await lerContatoPrestador(f, d.id))));
        }
      }

      docs = ordenar(docs, sort);
      return typeof limite === 'number' && limite > 0 ? docs.slice(0, limite) : docs;
    } catch (err) {
      return lancar(err);
    }
  }

  async function get(id) {
    const lista = await filter({ id });
    if (!lista.length) throw new ErroApi('Não encontrado.', 404);
    return lista[0];
  }

  async function create(dados = {}) {
    if (cfg.desligada) throw new ErroApi(INDISPONIVEL, 501);
    try {
      const user = await usuarioAtual({ obrigatorio: true });
      const f = await fb();
      const { collection, doc, addDoc, setDoc } = f.fsMod;
      const agora = new Date().toISOString();
      let registro = {
        ...limpar(dados),
        created_date: agora,
        updated_date: agora,
        created_by: user.email,
        created_by_id: user.id,
      };
      delete registro.id;

      if (nome === 'ServiceRequest') {
        registro.provider_user_id = registro.provider_id ? await donoDoPrestador(f, registro.provider_id) : '';
        registro.status = 'Pendente';
      }

      if (cfg.acesso === 'prestador') {
        if (user.role !== 'admin') for (const k of CAMPOS_PROTEGIDOS_PRESTADOR) delete registro[k];
        const { publico, privado } = separarPrestador(registro);
        const ref = await addDoc(collection(f.db, cfg.col), publico);
        await setDoc(doc(f.db, cfg.colPrivada, ref.id), { ...privado, created_by_id: user.id, created_by: user.email });
        return juntarPrestador({ ...publico, id: ref.id }, privado);
      }

      // Uma avaliação por pedido: o id dela é o id do pedido (as regras exigem).
      if (nome === 'ServiceReview') {
        if (!registro.request_id) throw new ErroApi('Avaliação sem pedido.', 400);
        await setDoc(doc(f.db, cfg.col, String(registro.request_id)), registro);
        return { ...registro, id: String(registro.request_id) };
      }

      const ref = await addDoc(collection(f.db, cfg.col), registro);
      return { ...registro, id: ref.id };
    } catch (err) {
      return lancar(err);
    }
  }

  async function bulkCreate(lista = []) {
    const out = [];
    for (const item of lista) out.push(await create(item));
    return out;
  }

  async function update(id, dados = {}) {
    if (cfg.desligada) throw new ErroApi(INDISPONIVEL, 501);
    try {
      const user = await usuarioAtual({ obrigatorio: true });
      const f = await fb();
      const { doc, setDoc, updateDoc } = f.fsMod;
      const patch = { ...limpar(dados), updated_date: new Date().toISOString() };
      for (const k of ['id', 'created_by', 'created_by_id', 'created_date', 'provider_user_id']) delete patch[k];

      if (cfg.acesso === 'usuario') {
        if (user.role !== 'admin' && id !== user.id) throw new ErroApi('Sem permissão.', 403);
        if (user.role !== 'admin') for (const k of CAMPOS_PROTEGIDOS_USUARIO) delete patch[k];
        await setDoc(doc(f.db, cfg.col, id), patch, { merge: true });
        if (id === user.id) perfilCache = null;
        return { ...patch, id };
      }

      if (cfg.acesso === 'prestador') {
        if (user.role !== 'admin') for (const k of CAMPOS_PROTEGIDOS_PRESTADOR) delete patch[k];
        const { publico, privado } = separarPrestador(patch);
        await updateDoc(doc(f.db, cfg.col, id), publico);
        if (Object.keys(privado).length) {
          const dono = user.role === 'admin' ? {} : { created_by_id: user.id };
          await setDoc(doc(f.db, cfg.colPrivada, id), { ...privado, ...dono, updated_date: patch.updated_date }, { merge: true });
        }
        return juntarPrestador({ ...publico, id }, privado);
      }

      await updateDoc(doc(f.db, cfg.col, id), patch);
      return { ...patch, id };
    } catch (err) {
      return lancar(err);
    }
  }

  async function remove(id) {
    if (cfg.desligada) throw new ErroApi(INDISPONIVEL, 501);
    try {
      await usuarioAtual({ obrigatorio: true });
      const f = await fb();
      const { doc, deleteDoc } = f.fsMod;
      if (cfg.acesso === 'prestador') await deleteDoc(doc(f.db, cfg.colPrivada, id)).catch(() => {});
      await deleteDoc(doc(f.db, cfg.col, id));
      return { id };
    } catch (err) {
      return lancar(err);
    }
  }

  return {
    filter,
    list: (sort, limite) => filter({}, sort, limite),
    get,
    create,
    bulkCreate,
    update,
    delete: remove,
  };
}

async function donoDoPrestador(f, providerId) {
  const { doc, getDoc } = f.fsMod;
  const snap = await getDoc(doc(f.db, ENTIDADES.ServiceProvider.col, String(providerId)));
  if (!snap.exists()) throw new ErroApi('Prestador não encontrado.', 404);
  return snap.data().created_by_id || '';
}

const repos = new Map();
const entities = new Proxy({}, {
  get(_, nome) {
    if (typeof nome !== 'string') return undefined;
    if (!repos.has(nome)) repos.set(nome, repositorio(nome));
    return repos.get(nome);
  },
});

// ── Arquivos (fotos) ─────────────────────────────────────────────────────────
// Fotos são reduzidas no navegador e guardadas no Firestore (resolve_arquivos), servidas
// pela função /api/arquivo/<id> do Vercel. Tudo dentro do plano grátis.

const TIPOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif'];
const MAX_BASE64 = 900 * 1024;

async function reduzirImagem(file, lado = 1280) {
  const bitmap = await createImageBitmap(file);
  let qualidade = 0.82;
  let tamanho = lado;
  for (let tentativa = 0; tentativa < 6; tentativa++) {
    const escala = Math.min(1, tamanho / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/webp', qualidade);
    const base64 = dataUrl.split(',')[1] || '';
    if (base64.length <= MAX_BASE64) return { base64, tipo: 'image/webp' };
    qualidade -= 0.12;
    tamanho = Math.round(tamanho * 0.8);
  }
  throw new ErroApi('A foto ficou grande demais. Tente outra imagem.', 413);
}

const integrations = {
  Core: {
    async UploadFile({ file } = {}) {
      if (!file) throw new ErroApi('Nenhum arquivo enviado.', 400);
      if (!TIPOS_IMAGEM.includes(file.type)) {
        throw new ErroApi('Por enquanto só dá para enviar fotos (JPG, PNG ou WebP).', 415);
      }
      try {
        const user = await usuarioAtual({ obrigatorio: true });
        const { base64, tipo } = await reduzirImagem(file);
        const f = await fb();
        const { collection, addDoc } = f.fsMod;
        const ref = await addDoc(collection(f.db, 'resolve_arquivos'), {
          dados: base64,
          tipo,
          created_by_id: user.id,
          created_date: new Date().toISOString(),
        });
        return { file_url: `/api/arquivo/${ref.id}` };
      } catch (err) {
        return lancar(err);
      }
    },
  },
};

// ── Funções que antes rodavam no servidor do Base44 ──────────────────────────

async function listarPrestadoresPublicos({ occupation, provider_id, page = 1, limit = 20 } = {}) {
  const lim = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);
  const pag = Math.min(Math.max(parseInt(page, 10) || 1, 1), 100);
  let lista;
  if (provider_id) {
    lista = await entities.ServiceProvider.filter({ id: provider_id, verified: true });
  } else {
    lista = await entities.ServiceProvider.filter(occupation ? { verified: true, occupation } : { verified: true }, '-rating');
  }
  lista = lista.filter((p) => !ehPrestadorDeTeste(p)).map(prestadorPublico);
  const inicio = (pag - 1) * lim;
  const pagina = lista.slice(inicio, inicio + lim);
  return { ok: true, providers: pagina, page: pag, limit: lim, has_more: inicio + lim < lista.length };
}

async function servicosAprovados() {
  const [lista, prestadores] = await Promise.all([
    entities.ServiceListing.filter({ active: true }, '-created_date'),
    entities.ServiceProvider.filter({ verified: true }),
  ]);
  return servicosDeAprovados(lista, prestadores);
}

async function buscarServicos({ query: termo = '', limit = 8 } = {}) {
  const q = String(termo).trim().toLowerCase();
  if (!q) return { services: [] };
  const lista = await servicosAprovados();
  const services = lista
    .filter((s) => [s.title, s.category, s.description].some((v) => String(v || '').toLowerCase().includes(q)))
    .slice(0, limit);
  return { services };
}

async function dadosDoAdmin() {
  const user = await usuarioAtual({ obrigatorio: true });
  if (user.role !== 'admin') throw new ErroApi('Sem permissão.', 403);
  const [users, transactions, providers, subscriptions] = await Promise.all([
    entities.User.list('-created_date'),
    entities.Transaction.list('-date'),
    entities.ServiceProvider.list('-created_date'),
    entities.Subscription.list('-created_date'),
  ]);
  return { users, transactions, providers, subscriptions, leads: [], payments: [] };
}

const FUNCOES_LOCAIS = {
  adminDashboardData: async () => ({ data: await dadosDoAdmin() }),
  listPublicProviders: async (p) => ({ data: await listarPrestadoresPublicos(p) }),
  searchServices: async (p) => buscarServicos(p),
  listFeaturedServices: async ({ limit = 6 } = {}) => ({ services: (await servicosAprovados()).slice(0, limit) }),
  getRecommendations: async () => ({ data: { recommendations: [] } }),
  getProviderFounderStatus: async () => ({ data: null }),
  getFounderStats: async () => ({ data: { unavailable: true } }),
  logClientError: async () => ({ data: { ok: true } }),
  logError: async () => ({ data: { ok: true } }),
  logPerformance: async () => ({ data: { ok: true } }),
};

const functions = {
  async invoke(nome, payload = {}) {
    const fn = FUNCOES_LOCAIS[nome];
    if (!fn) throw new ErroApi(INDISPONIVEL, 501, 'indisponivel');
    return fn(payload);
  },
};

// Recursos do Base44 sem equivalente grátis por enquanto (agentes de IA, logs do app).
const agents = {
  async createConversation() { throw new ErroApi(INDISPONIVEL, 501, 'indisponivel'); },
  async addMessage() { throw new ErroApi(INDISPONIVEL, 501, 'indisponivel'); },
  subscribeToConversation() { return () => {}; },
  getWhatsAppConnectURL() { return null; },
};

const appLogs = {
  async logUserInApp() { return null; },
};

export const api = { auth, entities, integrations, functions, agents, appLogs };
export default api;
