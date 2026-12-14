// Medição da vitrine, só depois do "Aceitar" (LGPD). Sem escolha, nada de terceiros é carregado.
(function () {
  var cfg = window.RESOLVE_CFG || {};
  var CHAVE = 'resolve_consent';
  var ativo = false;
  var comecou = false;

  function ler() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function gravar(v) { try { localStorage.setItem(CHAVE, v); } catch (e) { /* vale só nesta visita */ } }
  function script(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }
  function gtag() { window.dataLayer.push(arguments); }

  function ativar() {
    if (ativo || navigator.globalPrivacyControl === true || (!cfg.ga4 && !cfg.pixel)) return;
    ativo = true;
    if (cfg.ga4) {
      window.dataLayer = window.dataLayer || [];
      gtag('js', new Date());
      gtag('config', cfg.ga4);
      script('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4));
    }
    if (cfg.pixel) {
      var fbq = window.fbq = window.fbq || function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
      };
      fbq.queue = fbq.queue || [];
      fbq.loaded = true;
      fbq.version = '2.0';
      fbq('set', 'autoConfig', false, cfg.pixel); // sem coleta automática de cliques e campos
      fbq('init', cfg.pixel);
      fbq('track', 'PageView');
      script('https://connect.facebook.net/en_US/fbevents.js');
    }
  }

  function evento(nome, pixel) {
    if (!ativo) return;
    if (cfg.ga4) gtag('event', nome);
    if (cfg.pixel && pixel) window.fbq('track', pixel);
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (a && a.getAttribute('href').indexOf('https://wa.me/') === 0) evento('whatsapp_click', 'Contact');
  });
  document.addEventListener('focusin', function (e) {
    if (!ativo || comecou || !(e.target && e.target.closest && e.target.closest('#lead'))) return;
    comecou = true;
    evento('form_start');
  });
  document.addEventListener('resolve:lead', function () { evento('generate_lead', 'Lead'); });

  var escolha = ler();
  if (escolha === 'granted') ativar();
  if (escolha) return;

  var aviso = document.createElement('div');
  aviso.className = 'aviso-cookies';
  aviso.setAttribute('role', 'dialog');
  aviso.setAttribute('aria-label', 'Cookies');
  aviso.innerHTML = '<p>Usamos Google Analytics e Meta Pixel para medir visitas e contatos. <a href="https://trancosoeventos.com.br/privacidade" rel="noopener">Privacidade</a></p>'
    + '<div><button type="button" data-recusar>Recusar</button><button type="button" data-aceitar>Aceitar</button></div>';
  function escolher(v) {
    gravar(v);
    aviso.remove();
    if (v === 'granted') ativar();
  }
  aviso.querySelector('[data-aceitar]').addEventListener('click', function () { escolher('granted'); });
  aviso.querySelector('[data-recusar]').addEventListener('click', function () { escolher('denied'); });
  document.body.appendChild(aviso);
})();
