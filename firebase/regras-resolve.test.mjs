// Testes das regras do Firestore do Trancoso Resolve (bloco firestore.resolve.rules).
// Rodar com o emulador (Java 21 + firebase-tools 14):
//   npx firebase emulators:exec --only firestore --project demo-resolve "node firebase/regras-resolve.test.mjs"
// Precisa de @firebase/rules-unit-testing e firebase instalados onde for rodar.
import { readFileSync } from 'node:fs';
import test, { after, before } from 'node:test';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import {
  doc, getDoc, setDoc, updateDoc, addDoc, deleteDoc, collection, query, where, getDocs,
} from 'firebase/firestore';

const bloco = readFileSync(new URL('./firestore.resolve.rules', import.meta.url), 'utf8');
const regras = `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n${bloco}\n  }\n}\n`;

let env;
const db = (uid, email) => (uid ? env.authenticatedContext(uid, { email }).firestore() : env.unauthenticatedContext().firestore());

before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-resolve', firestore: { rules: regras, host: '127.0.0.1', port: 8085 } });
});
after(async () => { await env?.cleanup(); });

async function semRegras(fn) {
  await env.withSecurityRulesDisabled(async (ctx) => fn(ctx.firestore()));
}

test('usuário cria o próprio perfil mas não vira admin', async () => {
  await env.clearFirestore();
  const ana = db('ana', 'ana@x.com');
  await assertFails(setDoc(doc(ana, 'resolve_usuarios/ana'), { role: 'admin' }));
  await assertSucceeds(setDoc(doc(ana, 'resolve_usuarios/ana'), { role: 'user', user_type: 'indefinido' }));
  await assertFails(updateDoc(doc(ana, 'resolve_usuarios/ana'), { role: 'admin' }));
  await assertSucceeds(updateDoc(doc(ana, 'resolve_usuarios/ana'), { user_type: 'prestador' }));
  await assertFails(getDoc(doc(db('bia', 'bia@x.com'), 'resolve_usuarios/ana')));
  await assertFails(getDocs(collection(ana, 'resolve_usuarios')));
});

test('prestador: perfil público sem contato, selo só pelo admin', async () => {
  await env.clearFirestore();
  await semRegras(async (fs) => setDoc(doc(fs, 'resolve_usuarios/adm'), { role: 'admin' }));
  const ana = db('ana', 'ana@x.com');
  await assertFails(setDoc(doc(ana, 'resolve_prestadores/p1'), { created_by_id: 'ana', phone: '73999' }));
  await assertFails(setDoc(doc(ana, 'resolve_prestadores/p1'), { created_by_id: 'ana', verified: true }));
  await assertFails(setDoc(doc(ana, 'resolve_prestadores/p1'), { created_by_id: 'bia', full_name: 'Ana' }));
  await assertSucceeds(setDoc(doc(ana, 'resolve_prestadores/p1'), { created_by_id: 'ana', full_name: 'Ana', occupation: 'Pintor' }));
  await assertSucceeds(setDoc(doc(ana, 'resolve_prestadores_contato/p1'), { created_by_id: 'ana', phone: '73999', cpf: '1' }));
  await assertFails(setDoc(doc(db('bia', 'bia@x.com'), 'resolve_prestadores_contato/p1'), { created_by_id: 'bia', phone: '1' }));

  // Sem selo: visitante não vê; dona vê.
  await assertFails(getDoc(doc(db(null), 'resolve_prestadores/p1')));
  await assertSucceeds(getDoc(doc(ana, 'resolve_prestadores/p1')));
  await assertFails(updateDoc(doc(ana, 'resolve_prestadores/p1'), { verified: true }));
  await assertFails(updateDoc(doc(ana, 'resolve_prestadores/p1'), { email: 'a@x.com' }));
  await assertSucceeds(updateDoc(doc(ana, 'resolve_prestadores/p1'), { bio: 'Pinto casas' }));

  await assertSucceeds(updateDoc(doc(db('adm', 'adm@x.com'), 'resolve_prestadores/p1'), { verified: true }));
  await assertSucceeds(getDoc(doc(db(null), 'resolve_prestadores/p1')));
  await assertSucceeds(getDocs(query(collection(db(null), 'resolve_prestadores'), where('verified', '==', true))));
  await assertFails(getDocs(collection(db(null), 'resolve_prestadores')));
  await assertSucceeds(getDocs(query(collection(ana, 'resolve_prestadores'), where('created_by_id', '==', 'ana'))));

  // Contato nunca é público.
  await assertFails(getDoc(doc(db(null), 'resolve_prestadores_contato/p1')));
  await assertFails(getDoc(doc(db('bia', 'bia@x.com'), 'resolve_prestadores_contato/p1')));
  await assertSucceeds(getDoc(doc(ana, 'resolve_prestadores_contato/p1')));
  await assertSucceeds(getDoc(doc(db('adm', 'adm@x.com'), 'resolve_prestadores_contato/p1')));
});

test('pedido: cliente e prestador do pedido, ninguém mais', async () => {
  await env.clearFirestore();
  await semRegras(async (fs) => setDoc(doc(fs, 'resolve_prestadores/p1'), { created_by_id: 'ana', verified: true }));
  const cli = db('cli', 'cli@x.com');
  await assertFails(addDoc(collection(cli, 'resolve_pedidos'), { created_by_id: 'cli', provider_id: 'p1', provider_user_id: 'outro' }));
  await assertFails(addDoc(collection(cli, 'resolve_pedidos'), { created_by_id: 'cli', provider_id: 'p1' }));
  const ref = await assertSucceeds(addDoc(collection(cli, 'resolve_pedidos'), { created_by_id: 'cli', provider_id: 'p1', provider_user_id: 'ana', status: 'Pendente' }));
  await assertSucceeds(addDoc(collection(cli, 'resolve_pedidos'), { created_by_id: 'cli', provider_user_id: '', status: 'Pendente' }));

  const ana = db('ana', 'ana@x.com');
  await assertSucceeds(getDocs(query(collection(ana, 'resolve_pedidos'), where('provider_id', '==', 'p1'), where('provider_user_id', '==', 'ana'))));
  await assertSucceeds(getDocs(query(collection(cli, 'resolve_pedidos'), where('created_by_id', '==', 'cli'))));
  await assertFails(getDocs(query(collection(db('bia', 'bia@x.com'), 'resolve_pedidos'), where('provider_id', '==', 'p1'))));
  await assertFails(getDoc(doc(db('bia', 'bia@x.com'), `resolve_pedidos/${ref.id}`)));
  await assertSucceeds(updateDoc(doc(ana, `resolve_pedidos/${ref.id}`), { status: 'Confirmado' }));
  await assertFails(updateDoc(doc(ana, `resolve_pedidos/${ref.id}`), { provider_user_id: 'bia' }));
  await assertFails(deleteDoc(doc(ana, `resolve_pedidos/${ref.id}`)));
  await assertSucceeds(deleteDoc(doc(cli, `resolve_pedidos/${ref.id}`)));
});

test('coleções de dono, fotos, assinatura e admin', async () => {
  await env.clearFirestore();
  await semRegras(async (fs) => {
    await setDoc(doc(fs, 'resolve_usuarios/adm'), { role: 'admin' });
    await setDoc(doc(fs, 'resolve_assinaturas/s1'), { user_email: 'ana@x.com', status: 'trial' });
  });
  const ana = db('ana', 'ana@x.com');
  const bia = db('bia', 'bia@x.com');
  await assertSucceeds(addDoc(collection(ana, 'resolve_favoritos'), { created_by_id: 'ana', provider_id: 'p1' }));
  await assertFails(addDoc(collection(ana, 'resolve_favoritos'), { created_by_id: 'bia' }));
  await assertSucceeds(getDocs(query(collection(ana, 'resolve_favoritos'), where('created_by_id', '==', 'ana'))));
  await assertFails(getDocs(query(collection(bia, 'resolve_favoritos'), where('created_by_id', '==', 'ana'))));

  const foto = await assertSucceeds(addDoc(collection(ana, 'resolve_arquivos'), { created_by_id: 'ana', dados: 'AAAA', tipo: 'image/webp' }));
  await assertFails(addDoc(collection(ana, 'resolve_arquivos'), { created_by_id: 'ana', dados: 'AAAA', tipo: 'text/html' }));
  await assertFails(addDoc(collection(db(null), 'resolve_arquivos'), { dados: 'AAAA', tipo: 'image/webp' }));
  await assertSucceeds(getDoc(doc(db(null), `resolve_arquivos/${foto.id}`)));
  await assertFails(getDocs(collection(db(null), 'resolve_arquivos')));
  await assertFails(getDocs(collection(ana, 'resolve_arquivos')));
  await assertFails(updateDoc(doc(ana, `resolve_arquivos/${foto.id}`), { dados: 'BBBB' }));

  await assertSucceeds(getDocs(query(collection(ana, 'resolve_assinaturas'), where('user_email', '==', 'ana@x.com'))));
  await assertFails(getDocs(query(collection(bia, 'resolve_assinaturas'), where('user_email', '==', 'ana@x.com'))));
  await assertFails(addDoc(collection(ana, 'resolve_assinaturas'), { user_email: 'ana@x.com', status: 'active' }));

  await assertFails(getDocs(collection(ana, 'resolve_adm_CampaignPost')));
  await assertSucceeds(getDocs(collection(db('adm', 'adm@x.com'), 'resolve_adm_CampaignPost')));
  await assertFails(getDocs(collection(db('adm', 'adm@x.com'), 'outra_colecao')));
  await assertFails(addDoc(collection(ana, 'resolve_pagamentos'), { valor: 1 }));
});

test('serviço só no próprio perfil; avaliação só de pedido concluído', async () => {
  await env.clearFirestore();
  await semRegras(async (fs) => setDoc(doc(fs, 'resolve_prestadores/p1'), { created_by_id: 'ana', verified: true }));
  const ana = db('ana', 'ana@x.com');
  const cli = db('cli', 'cli@x.com');
  const bia = db('bia', 'bia@x.com');
  await assertSucceeds(addDoc(collection(ana, 'resolve_servicos'), { created_by_id: 'ana', provider_id: 'p1' }));
  await assertFails(addDoc(collection(bia, 'resolve_servicos'), { created_by_id: 'bia', provider_id: 'p1' }));
  await assertFails(addDoc(collection(bia, 'resolve_servicos'), { created_by_id: 'bia' }));

  const base = { created_by_id: 'cli', provider_id: 'p1', provider_user_id: 'ana' };
  await assertFails(setDoc(doc(cli, 'resolve_pedidos/r0'), { ...base, status: 'Concluído' }));
  await assertSucceeds(setDoc(doc(cli, 'resolve_pedidos/r1'), { ...base, status: 'Pendente' }));
  const nota = { created_by_id: 'cli', request_id: 'r1', provider_id: 'p1', rating: 5 };
  await assertFails(setDoc(doc(cli, 'resolve_avaliacoes/r1'), nota));
  await assertFails(updateDoc(doc(cli, 'resolve_pedidos/r1'), { status: 'Concluído' }));
  await assertSucceeds(updateDoc(doc(ana, 'resolve_pedidos/r1'), { status: 'Concluído' }));
  await assertFails(setDoc(doc(bia, 'resolve_avaliacoes/r1'), { ...nota, created_by_id: 'bia' }));
  await assertFails(setDoc(doc(cli, 'resolve_avaliacoes/outra'), nota));
  await assertFails(setDoc(doc(cli, 'resolve_avaliacoes/r1'), { ...nota, rating: 50 }));
  await assertSucceeds(setDoc(doc(cli, 'resolve_avaliacoes/r1'), nota));
  await assertFails(setDoc(doc(cli, 'resolve_avaliacoes/r1'), { ...nota, rating: 1 }));
});
