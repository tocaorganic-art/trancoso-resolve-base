// Conexão do app com o Firebase (plano grátis Spark): login pelo Firebase Auth e dados no Firestore.
// O SDK só é baixado quando alguma tela precisa dele, para não pesar nas páginas públicas.
// Variáveis públicas por natureza (vão para o navegador), configuradas no Vercel:
// VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_API_KEY e, opcional, VITE_FIREBASE_AUTH_DOMAIN.

const env = import.meta.env || {};

// Marca no navegador que existe uma sessão aberta. Sem ela, o app sabe na hora que o visitante
// não está logado e não precisa baixar o Firebase só para descobrir isso.
export const CHAVE_SESSAO = 'resolve_sessao';

export function configFirebase(vars = env) {
  const projectId = (vars.VITE_FIREBASE_PROJECT_ID || '').trim();
  const apiKey = (vars.VITE_FIREBASE_API_KEY || '').trim();
  const authDomain = (vars.VITE_FIREBASE_AUTH_DOMAIN || '').trim() || (projectId ? `${projectId}.firebaseapp.com` : '');
  return { apiKey, authDomain, projectId };
}

export function firebaseConfigurado(vars = env) {
  const c = configFirebase(vars);
  return Boolean(c.apiKey && c.projectId);
}

function armazenamento() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function temSessaoMarcada() {
  return armazenamento()?.getItem(CHAVE_SESSAO) === '1';
}

export function marcarSessao(aberta) {
  const s = armazenamento();
  if (!s) return;
  if (aberta) s.setItem(CHAVE_SESSAO, '1');
  else s.removeItem(CHAVE_SESSAO);
}

let carregando = null;

export function carregarFirebase() {
  carregando ||= (async () => {
    if (!firebaseConfigurado()) {
      const erro = new Error('Login indisponível: Firebase não configurado neste ambiente.');
      erro.status = 503;
      throw erro;
    }
    const [appMod, authMod, fsMod] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore'),
    ]);
    const app = appMod.getApps()[0] || appMod.initializeApp(configFirebase());
    const auth = authMod.getAuth(app);
    auth.languageCode = 'pt';
    const db = fsMod.getFirestore(app);
    // Só nos testes: aponta para os emuladores locais do Firebase.
    const emulador = (env.VITE_FIREBASE_EMULADOR || '').trim();
    if (emulador) {
      authMod.connectAuthEmulator(auth, `http://${emulador}:9099`, { disableWarnings: true });
      fsMod.connectFirestoreEmulator(db, emulador, 8085);
    }
    await auth.authStateReady();
    marcarSessao(Boolean(auth.currentUser));
    authMod.onAuthStateChanged(auth, (u) => marcarSessao(Boolean(u)));
    return { app, auth, db, authMod, fsMod };
  })();
  carregando.catch(() => { carregando = null; });
  return carregando;
}
