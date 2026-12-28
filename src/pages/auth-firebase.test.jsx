import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '@/contexts/AppContext';

const api = vi.hoisted(() => ({
  auth: {
    me: vi.fn(),
    loginViaEmailPassword: vi.fn(),
    loginWithProvider: vi.fn(),
    register: vi.fn(),
    updateMe: vi.fn(),
    logout: vi.fn(),
    redirectToLogin: vi.fn(),
    resetPasswordRequest: vi.fn(),
  },
  entities: new Proxy({}, { get: () => ({ filter: vi.fn().mockResolvedValue([]), list: vi.fn().mockResolvedValue([]) }) }),
  functions: { invoke: vi.fn() },
  integrations: { Core: { UploadFile: vi.fn() } },
}));

vi.mock('@/api/client', () => ({ api, default: api }));

import Login from '@/pages/Login';
import CadastroNovo from '@/pages/CadastroNovo';
import Register from '@/pages/Register';
import Seguranca from '@/pages/Seguranca';

function montar(ui, rota = '/') {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AppProvider>
        <MemoryRouter initialEntries={[rota]}>{ui}</MemoryRouter>
      </AppProvider>
    </QueryClientProvider>,
  );
}

describe('telas de login e cadastro no Firebase', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.auth.me.mockRejectedValue(Object.assign(new Error('sem sessão'), { status: 401 }));
  });

  it('login por e-mail chama o Firebase e mostra o erro em português', async () => {
    api.auth.loginViaEmailPassword.mockRejectedValue(new Error('E-mail ou senha incorretos. Tente novamente.'));
    montar(<Login />, '/login?next=/MeusPedidos');
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'ana@x.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'segredo1' } });
    fireEvent.click(screen.getByRole('button', { name: /^Entrar$/ }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('E-mail ou senha incorretos'));
    expect(api.auth.loginViaEmailPassword).toHaveBeenCalledWith('ana@x.com', 'segredo1');
    expect(screen.getByRole('button', { name: /Continuar com Google/ })).toBeInTheDocument();
    expect(api.functions.invoke).not.toHaveBeenCalled();
  });

  it('cadastro cria a conta e vai direto para o perfil, sem código', async () => {
    api.auth.register.mockResolvedValue({ id: 'u1', email: 'ana@x.com', user_type: 'indefinido' });
    montar(<CadastroNovo />, '/CadastroNovo');
    await screen.findByLabelText('E-mail');
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'ana@x.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'segredo1' } });
    fireEvent.change(screen.getByLabelText('Confirmar senha'), { target: { value: 'segredo1' } });
    fireEvent.submit(screen.getByLabelText('E-mail').closest('form'));
    await screen.findByText(/link de confirmação/);
    expect(screen.getByText('Sou prestador')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Código/)).not.toBeInTheDocument();
  });

  it('registro e segurança renderizam sem 2FA', async () => {
    montar(<Register />, '/register');
    expect(await screen.findByRole('button', { name: /criar|cadastr/i })).toBeInTheDocument();
    api.auth.me.mockResolvedValue({ id: 'u1', email: 'ana@x.com', user_type: 'prestador' });
    montar(<Seguranca />, '/Seguranca');
    await screen.findByText(/Configurações de segurança da conta/);
    expect(screen.queryByText(/dois fatores/i)).not.toBeInTheDocument();
  });
});
