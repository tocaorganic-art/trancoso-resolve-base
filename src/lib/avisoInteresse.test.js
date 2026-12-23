import { describe, it, expect, vi } from 'vitest';
import { parametrosInteresse, enviarInteresse } from './avisoInteresse';

const form = {
  nome: 'Maria', profile_type: 'prestador', locality: 'Trancoso', category_interest: 'Diarista',
  whatsapp: '(73) 99999-0000', email: 'maria@exemplo.com', message: 'Quero entrar', consent: true,
};

describe('aviso do formulário /participar', () => {
  it('monta os campos do modelo de e-mail', () => {
    const p = parametrosInteresse(form, { utm_source: 'ig' });
    expect(p.nome).toBe('[Resolve participar] Maria');
    expect(p.evento).toBe('Trancoso Resolve: Prestador');
    expect(p.servicos).toBe('Diarista | Trancoso');
    expect(p.detalhes).toContain('https://wa.me/5573999990000');
    expect(p.detalhes).toContain('Origem: ig');
  });

  it('envia pelo EmailJS e falha se a resposta não for ok', async () => {
    const config = { VITE_EMAILJS_SERVICE_ID: 's', VITE_EMAILJS_TEMPLATE_ID: 't', VITE_EMAILJS_PUBLIC_KEY: 'k' };
    const ok = vi.fn().mockResolvedValue({ ok: true });
    await expect(enviarInteresse(form, {}, { fetchFn: ok, config })).resolves.toEqual({ ok: true });
    expect(ok.mock.calls[0][0]).toBe('https://api.emailjs.com/api/v1.0/email/send');
    const ruim = vi.fn().mockResolvedValue({ ok: false, status: 400 });
    await expect(enviarInteresse(form, {}, { fetchFn: ruim, config })).rejects.toThrow('EmailJS 400');
  });

  it('não envia sem configuração', async () => {
    await expect(enviarInteresse(form, {}, { fetchFn: vi.fn(), config: {} })).rejects.toThrow('não configurado');
  });
});

import { parametrosNovoCadastro, avisarNovoCadastro } from './avisoInteresse';

describe('aviso de novo cadastro', () => {
  it('monta o aviso para a equipe com ocupação e link do WhatsApp', () => {
    const p = parametrosNovoCadastro({ nome: 'TESTE', whatsapp: '(73) 99999-0000', ocupacao: 'Piscineiro', regiao: 'Trancoso' });
    expect(p.nome).toBe('[Resolve novo prestador] TESTE');
    expect(p.servicos).toBe('Piscineiro | Trancoso');
    expect(p.detalhes).toContain('https://wa.me/5573999990000');
  });
  it('não envia sem configuração', async () => {
    const fetchFn = vi.fn();
    const r = await avisarNovoCadastro({ nome: 'X' }, { fetchFn, config: {} });
    expect(r.ok).toBe(false);
    expect(fetchFn).not.toHaveBeenCalled();
  });
});
