import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Bell, Zap, Download } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';

const STORAGE_KEY = 'tr_onboarding_done';

export default function OnboardingTour() {
  const { t } = useApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const done = localStorage.getItem(STORAGE_KEY);
    if (!done) {
      const timer = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 bg-black/60 z-50 backdrop-blur-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismiss}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 20 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            <div className="pointer-events-auto bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-amber-100">

              {/* Header — gradiente terra */}
              <div className="bg-linear-to-br from-amber-600 to-amber-800 px-6 pt-8 pb-6 text-center relative">
                {/* Ícone central */}
                <div className="mx-auto w-20 h-20 bg-white/15 rounded-full flex items-center justify-center mb-4 ring-4 ring-white/20">
                  <Smartphone className="w-10 h-10 text-white" />
                </div>

                <h2 className="text-xl font-bold text-white mb-2 leading-snug">
                  {t('onboarding.title1')}<br />{t('onboarding.title2')}
                </h2>
                <p className="text-amber-100 text-sm leading-relaxed">
                  {t('onboarding.description')}
                </p>
              </div>

              {/* Benefícios rápidos */}
              <div className="px-6 py-4 space-y-2 bg-amber-50/60">
                {[
                  { icon: <Zap className="w-4 h-4 text-amber-600" />, text: t('onboarding.benefit1') },
                  { icon: <Bell className="w-4 h-4 text-amber-600" />, text: t('onboarding.benefit2') },
                  { icon: <Download className="w-4 h-4 text-amber-600" />, text: t('onboarding.benefit3') },
                ].map(({ icon, text }) => (
                  <div key={text} className="flex items-center gap-2 text-sm text-stone-800">
                    {icon}
                    <span>{text}</span>
                  </div>
                ))}
              </div>

              {/* Botão de download */}
              <div className="px-6 pb-6 pt-4 space-y-3">
                {/* Baixar Agora */}
                <a
                  href="https://www.trancosoresolve.com.br"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={dismiss}
                  className="flex items-center justify-center gap-3 w-full bg-amber-700 hover:bg-amber-800 text-white rounded-xl py-3 px-4 transition-colors font-semibold text-base"
                >
                  <Download className="w-5 h-5" />
                  {t('onboarding.download')}
                </a>

                {/* Continuar no site */}
                <button
                  onClick={dismiss}
                  className="w-full text-sm text-stone-500 hover:text-stone-700 py-2 transition-colors"
                >
                  {t('onboarding.continueOnSite')} →
                </button>
              </div>

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
