import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { trackLead } from '@/utils/analytics.js';
import { trackAnalyticsEvent } from '@/utils/consent.js';
import { buildPublicLeadPayload, isValidBrazilianPhone } from '@/utils/leadValidation.js';
import { Button } from '@/components/ui/button';
import { CheckCircle, Loader2, MessageCircle } from 'lucide-react';

const OCUPACOES = [
  'Limpeza', 'Garçom', 'Pedreiro', 'Jardinagem', 'Babá',
  'Eletricista', 'Encanador', 'Pintor', 'Cozinheiro', 'Piscineiro',
  'DJ', 'Motorista', 'Segurança', 'Outro'
];

export default function LeadPrestadorForm() {
  const [form, setForm] = useState({ name: '', phone: '', occupation: '', consent: false, website: '' });
  const [status, setStatus] = useState('idle');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidBrazilianPhone(form.phone)) {
      setStatus('telefone');
      return;
    }
    if (!form.consent) {
      setStatus('consentimento');
      return;
    }
    setStatus('loading');
    try {
      await base44.functions.invoke('createPublicLead', buildPublicLeadPayload({
        name: form.name,
        phone: form.phone,
        serviceInterest: form.occupation,
        source: 'seja-prestador',
        type: 'prestador',
        consent: form.consent,
        website: form.website,
      }));
      trackLead({ service_interest: form.occupation, source: 'seja-prestador' });
      // Conversão "Enviar formulário de lead" no Google Ads (cadastro prestador / 100 vagas).
      if (sessionStorage.getItem('gads-prestador-conversion-sent') !== '1') {
        sessionStorage.setItem('gads-prestador-conversion-sent', '1');
        trackAnalyticsEvent('conversion', {
          send_to: 'AW-18431007500/hWPACJHx0u4cEIy2y9RE',
          value: 1.0,
          currency: 'BRL',
        });
      }
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
        <h3 className="text-xl font-bold text-green-800 mb-2">Ótimo! Recebemos seus dados 🎉</h3>
        <p className="text-green-700">
          Em breve entraremos em contato pelo seu WhatsApp com tudo que você precisa saber para começar.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8">
      <div className="flex items-center gap-2 mb-2">
        <MessageCircle className="w-5 h-5 text-amber-700" />
        <span className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Sem compromisso</span>
      </div>
      <h2 className="text-2xl font-bold text-slate-900 mb-1">Quer saber mais antes de se cadastrar?</h2>
      <p className="text-slate-600 text-sm mb-6">Deixe seu contato e te explicamos tudo pelo WhatsApp.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Seu nome *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Seu nome"
              className="w-full rounded-lg border border-amber-200 bg-white px-4 py-3 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">WhatsApp *</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              placeholder="(73) 9 0000-0000"
              className="w-full rounded-lg border border-amber-200 bg-white px-4 py-3 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Sua ocupação *</label>
          <select
            required
            aria-label="Sua ocupação"
            value={form.occupation}
            onChange={e => setForm(f => ({ ...f, occupation: e.target.value }))}
            className="w-full rounded-lg border border-amber-200 bg-white px-4 py-3 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-400"
          >
            <option value="">Selecione sua área...</option>
            {OCUPACOES.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
          <label htmlFor="prestador_website">Não preencha este campo</label>
          <input id="prestador_website" tabIndex={-1} autoComplete="off" value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} />
        </div>
        <label htmlFor="prestador_consent" className="flex items-start gap-2 text-xs text-slate-600">
          <input id="prestador_consent" type="checkbox" required checked={form.consent} onChange={e => setForm(f => ({ ...f, consent: e.target.checked }))} className="mt-0.5 h-4 w-4 accent-amber-600" />
          <span>Autorizo o contato e o armazenamento dos meus dados conforme a <a href="/politica-privacidade" className="text-amber-700 underline">Política de Privacidade</a>.</span>
        </label>
        {status === 'telefone' && (
          <p className="text-red-600 text-sm" role="alert">Confira o WhatsApp: use o DDD e o número, por exemplo (73) 9 0000-0000.</p>
        )}
        {status === 'consentimento' && (
          <p className="text-red-600 text-sm" role="alert">Marque a autorização de contato para enviar.</p>
        )}
        {status === 'error' && (
          <p className="text-red-600 text-sm" role="alert">Não conseguimos enviar agora. Tente de novo em instantes.</p>
        )}
        <Button
          type="submit"
          disabled={status === 'loading'}
          className="w-full bg-amber-700 hover:bg-amber-800 text-white font-bold text-base py-3"
        >
          {status === 'loading' ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Enviando...</>
          ) : (
            <>Receber informações no WhatsApp</>
          )}
        </Button>
        <p className="text-xs text-slate-600 text-center">✓ Sem spam &nbsp;✓ Sem compromisso &nbsp;✓ Retorno em até 24h</p>
      </form>
    </div>
  );
}