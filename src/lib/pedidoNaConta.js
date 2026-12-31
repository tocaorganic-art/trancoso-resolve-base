// Quem está logado também vê em "Meus Pedidos" o pedido feito pelo formulário do site.
// O pedido já foi gravado e avisado à equipe antes: falha aqui nunca o derruba.
import { api } from '@/api/client';
import { withTimeout } from '@/lib/utils';

export async function registrarPedidoNaConta(dados, { cliente = api, limiteMs = 8000 } = {}) {
  try {
    if (!(await cliente.auth.isAuthenticated())) return false;
    const resumo = [dados.servico, dados.local].filter(Boolean).join(' em ');
    await withTimeout(
      cliente.entities.ServiceRequest.create({
        client_name: dados.nome,
        client_phone: dados.telefone,
        message: [resumo, dados.mensagem].filter(Boolean).join('\n'),
        origem: 'formulario-site',
      }),
      limiteMs,
    );
    return true;
  } catch {
    return false;
  }
}
