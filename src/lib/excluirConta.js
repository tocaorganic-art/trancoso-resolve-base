import { api } from '@/api/client';

// Apaga os dados da própria pessoa e o login dela. As regras do Firestore só deixam
// apagar o que é dela, então nada de outra pessoa é tocado.
export async function excluirMinhaConta({ providerId } = {}) {
  const user = await api.auth.me();
  const [pedidos, avaliacoes, favoritos, clientes, financeiro, servicos] = await Promise.all([
    api.entities.ServiceRequest.filter({}),
    api.entities.ServiceReview.filter({ created_by: user.email }),
    api.entities.Favorite.filter({}),
    api.entities.ClientProfile.filter({}),
    api.entities.Transaction.filter({}),
    providerId ? api.entities.ServiceListing.filter({ provider_id: providerId }) : Promise.resolve([]),
  ]);
  const apagar = (entidade, lista) => lista.map((item) => api.entities[entidade].delete(item.id));
  await Promise.all([
    ...apagar('ServiceRequest', pedidos),
    ...apagar('ServiceReview', avaliacoes),
    ...apagar('Favorite', favoritos),
    ...apagar('ClientProfile', clientes),
    ...apagar('Transaction', financeiro),
    ...apagar('ServiceListing', servicos),
  ]);
  if (providerId) await api.entities.ServiceProvider.delete(providerId);
  await api.auth.deleteAccount();
  await api.auth.logout('/');
}
