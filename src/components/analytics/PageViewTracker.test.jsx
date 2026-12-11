import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { AppProvider } from '@/contexts/AppContext';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import CookieConsent from '@/components/CookieConsent';
import PageViewTracker from '@/components/analytics/PageViewTracker';
import { initFacebookPixel, OFFICIAL_PIXEL_ID } from '@/lib/facebook-pixel';
import { pixelTrack } from '@/lib/pixel';

function pixelCalls(eventName) {
  return (window.fbq?.queue || []).filter(([, name]) => name === eventName);
}

describe('consentimento e Meta Pixel', () => {
  beforeEach(() => {
    localStorage.clear();
    document.getElementById('trancoso-meta-pixel')?.remove();
    delete document.documentElement.dataset.trancosoPixelInitialized;
    delete window.fbq;
    delete window._fbq;
    delete window.gtag;
    delete window.dataLayer;
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
  });

  it('inicializa o Pixel oficial após aceite e envia um único PageView', async () => {
    const view = render(
      <AppProvider><MemoryRouter initialEntries={['/']}>
        <PageViewTracker />
        <CookieConsent />
      </MemoryRouter></AppProvider>,
    );

    expect(window.fbq).toBeUndefined();
    expect(document.getElementById('trancoso-meta-pixel')).toBeNull();

    fireEvent.click(await screen.findByRole('button', { name: 'Aceitar' }));

    expect(document.getElementById('trancoso-meta-pixel')).not.toBeNull();
    expect(pixelCalls(OFFICIAL_PIXEL_ID)).toHaveLength(1);
    expect(pixelCalls('PageView')).toHaveLength(1);

    // Simula a ativação posterior do App e um rerender da mesma rota.
    initFacebookPixel();
    view.rerender(
      <AppProvider><MemoryRouter initialEntries={['/']}>
        <PageViewTracker />
        <CookieConsent />
      </MemoryRouter></AppProvider>,
    );

    expect(pixelCalls(OFFICIAL_PIXEL_ID)).toHaveLength(1);
    expect(pixelCalls('PageView')).toHaveLength(1);
  });

  it('mantém Pixel e PageView desativados quando marketing é recusado', async () => {
    const view = render(
      <AppProvider><MemoryRouter initialEntries={['/']}>
        <PageViewTracker />
        <CookieConsent />
      </MemoryRouter></AppProvider>,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Rejeitar' }));
    view.rerender(
      <AppProvider><MemoryRouter initialEntries={['/']}>
        <PageViewTracker />
        <CookieConsent />
      </MemoryRouter></AppProvider>,
    );

    expect(window.fbq).toBeUndefined();
    expect(document.getElementById('trancoso-meta-pixel')).toBeNull();
  });

  it('usa somente o Pixel oficial, ignorando ambiente e parâmetros externos', () => {
    localStorage.setItem('cookie-consent', JSON.stringify({ marketing: true }));
    vi.stubEnv('VITE_FB_PIXEL_ID', '908361385639766');

    expect(initFacebookPixel({ pixelId: '2222634538513651' })).toBe(true);
    expect(pixelCalls(OFFICIAL_PIXEL_ID)).toHaveLength(1);
    expect(pixelCalls('908361385639766')).toHaveLength(0);
    expect(pixelCalls('2222634538513651')).toHaveLength(0);
  });

  it('não envia evento por fbq preexistente sem consentimento de marketing', () => {
    const fbq = vi.fn();
    window.fbq = fbq;

    pixelTrack('Lead');

    expect(fbq).not.toHaveBeenCalled();
    expect(document.getElementById('trancoso-meta-pixel')).toBeNull();
  });
});
