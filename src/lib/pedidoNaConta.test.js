import { describe, it, expect, vi } from 'vitest';
import { registrarPedidoNaConta } from './pedidoNaConta.js';

const dados = { nome: 'Pessoa Teste', telefone: '(73) 99999-0000', servico: 'Limpeza', local: 'Trancoso', mensagem: 'Sábado' };
const cliente = (logado, create = vi.fn().mockResolvedValue({ id: 'p1' })) => ({
  auth: { isAuthenticated: vi.fn().mockResolvedValue(logado) },
  entities: { ServiceRequest: { create } },
});

describe('pedido do formulário na conta', () => {
  it('sem login não grava nada', async () => {
    const c = cliente(false);
    expect(await registrarPedidoNaConta(dados, { cliente: c })).toBe(false);
    expect(c.entities.ServiceRequest.create).not.toHaveBeenCalled();
  });

  it('com login grava o pedido sem prestador', async () => {
    const c = cliente(true);
    expect(await registrarPedidoNaConta(dados, { cliente: c })).toBe(true);
    expect(c.entities.ServiceRequest.create).toHaveBeenCalledWith({
      client_name: 'Pessoa Teste',
      client_phone: '(73) 99999-0000',
      message: 'Limpeza em Trancoso\nSábado',
      origem: 'formulario-site',
    });
  });

  it('erro ou demora ao gravar não derruba o envio', async () => {
    const falha = cliente(true, vi.fn().mockRejectedValue(new Error('sem permissão')));
    expect(await registrarPedidoNaConta(dados, { cliente: falha })).toBe(false);
    const trava = cliente(true, vi.fn(() => new Promise(() => {})));
    expect(await registrarPedidoNaConta(dados, { cliente: trava, limiteMs: 20 })).toBe(false);
  });
});
