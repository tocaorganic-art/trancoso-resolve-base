// Teste de ponta a ponta do cliente de dados contra os emuladores do Firebase, com as
// regras de firebase/firestore.resolve.rules. Só roda quando os emuladores estão de pé:
//   npx firebase emulators:exec --only auth,firestore --project demo-resolve "npx vitest run src/api/client.emulador.test.js"
// (firebase.json de teste com a regra embrulhada; ver firebase/README.md)
import { describe, it, expect, beforeAll, vi } from 'vitest';

const ligado = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

describe.skipIf(!ligado)('cliente de dados no emulador', () => {
  let api;
  const senha = 'senha-teste-123';
  const sufixo = Date.now();

  beforeAll(async () => {
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'demo-resolve');
    vi.stubEnv('VITE_FIREBASE_API_KEY', 'chave-de-teste');
    vi.stubEnv('VITE_FIREBASE_EMULADOR', '127.0.0.1');
    window.location.href = 'http://localhost:3000/';
    ({ api } = await import('./client.js'));
  });

  it('cadastro de prestador, selo, pedido e painel', async () => {
    // Prestadora se cadastra e monta o perfil.
    const ana = await api.auth.register({ email: `ana${sufixo}@x.com`, password: senha });
    expect(ana.role).toBe('user');
    await api.auth.updateMe({ user_type: 'prestador', role: 'admin' });
    expect((await api.auth.me()).role).toBe('user');

    const perfil = await api.entities.ServiceProvider.create({
      full_name: 'Ana Pintora', email: ana.email, phone: '73999990000', occupation: 'Pintor',
      verified: true, location: { city: 'Trancoso', address: 'Rua A, 1', lat: -16.5, lng: -39.1 },
    });
    expect(perfil.verified).toBeUndefined();
    const meus = await api.entities.ServiceProvider.filter({ created_by: ana.email });
    expect(meus).toHaveLength(1);
    expect(meus[0].phone).toBe('73999990000');
    expect(meus[0].location.address).toBe('Rua A, 1');
    await api.entities.ServiceProvider.update(perfil.id, { bio: 'Pinto casas', verified: true, phone: '73988887777' });
    const depois = (await api.entities.ServiceProvider.filter({ created_by: ana.email }))[0];
    expect(depois.bio).toBe('Pinto casas');
    expect(depois.verified).toBeUndefined();
    expect(depois.phone).toBe('73988887777');
    await api.entities.ServiceListing.create({ provider_id: perfil.id, title: 'Pintura de parede', active: true });

    // Sem selo, a vitrine pública não mostra.
    await api.auth.logout('/');
    let publica = await api.functions.invoke('listPublicProviders', {});
    expect(publica.data.providers.find((p) => p.id === perfil.id)).toBeUndefined();

    // Admin dá o selo (role de admin só se grava por fora do app, como no console).
    const adm = await api.auth.register({ email: `adm${sufixo}@x.com`, password: senha });
    await fetch(`http://127.0.0.1:8085/v1/projects/demo-resolve/databases/(default)/documents/resolve_usuarios/${adm.id}?updateMask.fieldPaths=role`, {
      method: 'PATCH',
      headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { role: { stringValue: 'admin' } } }),
    });
    await api.auth.logout('/');
    await api.auth.loginViaEmailPassword(adm.email, senha);
    expect((await api.auth.me()).role).toBe('admin');
    await api.entities.ServiceProvider.update(perfil.id, { verified: true });
    const contatoAdmin = (await api.entities.ServiceProvider.filter({ id: perfil.id }))[0];
    expect(contatoAdmin.phone).toBe('73988887777');
    await api.auth.logout('/');
    publica = await api.functions.invoke('listPublicProviders', {});
    const naVitrine = publica.data.providers.find((p) => p.id === perfil.id);
    expect(naVitrine).toBeTruthy();
    expect(naVitrine.phone).toBeUndefined();
    expect(naVitrine.location).toEqual({ city: 'Trancoso', neighborhood: null });

    // Cliente pede serviço.
    const cli = await api.auth.register({ email: `cli${sufixo}@x.com`, password: senha });
    const pedido = await api.entities.ServiceRequest.create({ provider_id: perfil.id, date: '2027-01-05', status: 'Pendente' });
    expect(pedido.provider_user_id).toBe(ana.id);
    expect((await api.entities.ServiceRequest.filter({}, '-date')).map((p) => p.id)).toContain(pedido.id);
    await api.entities.Favorite.create({ provider_id: perfil.id });
    expect(await api.entities.Favorite.filter({ provider_id: perfil.id })).toHaveLength(1);
    expect(await api.entities.CampaignPost.list()).toEqual([]);
    await expect(api.entities.Payment.create({ valor: 1 })).rejects.toMatchObject({ status: 501 });
    await expect(api.functions.invoke('createSubscriptionCheckout', {})).rejects.toMatchObject({ status: 501 });
    expect(cli.role).toBe('user');

    // Pedido do formulário do site, logado: aparece em "Meus Pedidos" sem prestador.
    const { registrarPedidoNaConta } = await import('../lib/pedidoNaConta.js');
    expect(await registrarPedidoNaConta({ nome: 'Cli', telefone: '73999990000', servico: 'Limpeza', local: 'Trancoso' })).toBe(true);
    const doSite = (await api.entities.ServiceRequest.filter({}, '-date')).find((p) => p.origem === 'formulario-site');
    expect(doSite).toMatchObject({ status: 'Pendente', provider_user_id: '', created_by_id: cli.id });

    // Prestadora vê o pedido na agenda dela e confirma.
    await api.auth.logout('/');
    await api.auth.loginViaEmailPassword(ana.email, senha);
    const agenda = await api.entities.ServiceRequest.filter({ provider_id: perfil.id }, '-created_date');
    expect(agenda.map((p) => p.id)).toContain(pedido.id);
    await api.entities.ServiceRequest.update(pedido.id, { status: 'Confirmado' });
    expect(await api.entities.Favorite.filter({ provider_id: perfil.id })).toHaveLength(0);
  });
});
