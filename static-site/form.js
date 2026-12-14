// Formulário de lead da vitrine: grava no Firestore (REST) e avisa por EmailJS. Sem servidor.
const cfg = window.RESOLVE_CFG || {};
const form = document.getElementById('lead');
if (form) {
  const msg = document.getElementById('lead-msg');
  const ok = document.getElementById('lead-ok');
  const LIMITE = 3;
  const valor = (v) => (typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : v instanceof Date ? { timestampValue: v.toISOString() } : { stringValue: String(v) });
  const campos = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [k, valor(v)]));
  const podeEnviar = () => {
    try {
      const n = Number(sessionStorage.getItem('lead_envios') || 0);
      if (n >= LIMITE) return false;
      sessionStorage.setItem('lead_envios', String(n + 1));
    } catch { /* sem storage: não bloqueia */ }
    return true;
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (!d.nome?.trim() || !d.whatsapp?.trim()) { msg.textContent = 'Preencha seu nome e seu WhatsApp.'; return; }
    if (d.site) { form.hidden = true; ok.hidden = false; return; } // robô: finge sucesso, não grava
    if (!podeEnviar()) { msg.textContent = 'Muitos envios. Fale com a gente pelo WhatsApp.'; ok.hidden = false; return; }
    const botao = form.querySelector('button[type=submit]');
    botao.disabled = true; msg.textContent = '';
    const pedido = { nome: d.nome.trim(), whatsapp: d.whatsapp.trim(), servico: d.servico, cidade: d.cidade, mensagem: (d.mensagem || '').trim(), pagina: form.dataset.pagina || '/', status: 'novo', origem: 'vitrine-resolve', criadoEm: new Date() };
    try {
      if (!cfg.projectId || !cfg.apiKey) throw new Error('sem configuração');
      const r = await fetch(`https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/leads_resolve?key=${encodeURIComponent(cfg.apiKey)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: campos(pedido) }) });
      if (!r.ok) throw new Error('Firestore ' + r.status);
      form.hidden = true; ok.hidden = false;
      document.dispatchEvent(new Event('resolve:lead'));
      const e2 = cfg.emailjs || {};
      if (e2.serviceId && e2.templateId && e2.publicKey) {
        fetch('https://api.emailjs.com/api/v1.0/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ service_id: e2.serviceId, template_id: e2.templateId, user_id: e2.publicKey, template_params: { nome: pedido.nome, whatsapp: pedido.whatsapp, evento: 'Trancoso Resolve (vitrine) ' + pedido.pagina, servicos: [pedido.servico, pedido.cidade].filter(Boolean).join(' | '), chegada: '', saida: '', pessoas: '', mensagem: pedido.mensagem, detalhes: '' } }) }).catch(() => {});
      }
    } catch {
      msg.textContent = 'Não consegui enviar agora. Chame a gente no WhatsApp.';
      ok.hidden = false;
      botao.disabled = false;
    }
  });
}
