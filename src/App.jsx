import './App.css'
import { useEffect, useState } from 'react'
import { Toaster } from "@/components/ui/toaster"
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { AppProvider } from '@/contexts/AppContext'
import { queryClientInstance } from '@/lib/query-client'
import { reportWebVitals, measurePageLoad } from '@/lib/performance'
import VisualEditAgent from '@/lib/VisualEditAgent'
import NavigationTracker from '@/lib/NavigationTracker'
import AndroidBackHandler from '@/components/android/AndroidBackHandler'
import AndroidBottomTabsPreserver from '@/components/android/AndroidBottomTabsPreserver'
import WhatsAppStickyBar from '@/components/servicos/WhatsAppStickyBar'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ErrorBoundary from '@/components/ErrorBoundary';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import ProtectedRoute from '@/components/ProtectedRoute';
import { CONSENT_CHANGED_EVENT, activateOptionalTracking, readConsent } from '@/utils/consent.js';
import { AI_CHAT_SUSPENDED } from '@/lib/feature-flags';
import ReveillonLanding, { REVEILLON_PATH } from '@/components/reveillon/ReveillonLanding';
// Páginas carregadas sob demanda (code-splitting) para reduzir o bundle inicial.
const FilaVerificacaoPage = lazy(() => import('@/pages/FilaVerificacao'));
const AdminPagamentosPage = lazy(() => import('@/pages/AdminPagamentos'));
const InvestidoresPage = lazy(() => import('@/pages/Investidores'));
const AdminAntecedentesPage = lazy(() => import('@/pages/AdminAntecedentes'));
const ServicoLandingPage = lazy(() => import('@/pages/ServicoLanding'));
const SolicitacaoConfirmadaPage = lazy(() => import('@/pages/SolicitacaoConfirmada'));
const AboutPage = lazy(() => import('@/pages/About'));
const ConciergePage = lazy(() => import('@/pages/ConciergePage'));
const ContactPage = lazy(() => import('@/pages/Contact'));
const PoliticaDevolucoesPage = lazy(() => import('@/pages/PoliticaDevolucoes'));
const TermosDeServicoPage = lazy(() => import('@/pages/TermosDeServico'));
const AssinaturaConfirmadaPage = lazy(() => import('@/pages/AssinaturaConfirmada'));
const SeoDashboard = lazy(() => import('@/pages/admin/SeoDashboard'));
const ConfiguracaoMarketing = lazy(() => import('@/pages/admin/ConfiguracaoMarketing'));
const DiaristaTrancoso = lazy(() => import('@/pages/servicos/DiaristaTrancoso'));
const AdminMetricasPage = lazy(() => import('@/pages/AdminMetricas'));
const EletricistaTrancoso = lazy(() => import('@/pages/servicos/EletricistaTrancoso'));
const PiscineiroTrancoso = lazy(() => import('@/pages/servicos/PiscineiroTrancoso'));
const PedreiroTrancoso = lazy(() => import('@/pages/servicos/PedreiroTrancoso'));
const PintorTrancoso = lazy(() => import('@/pages/servicos/PintorTrancoso'));
const JardineiroTrancoso = lazy(() => import('@/pages/servicos/JardineiroTrancoso'));
const EncanadorTrancoso = lazy(() => import('@/pages/servicos/EncanadorTrancoso'));
const ChefTrancoso = lazy(() => import('@/pages/servicos/ChefTrancoso'));
const SegurancaTrancoso = lazy(() => import('@/pages/servicos/SegurancaTrancoso'));
const MotoristaTrancoso = lazy(() => import('@/pages/servicos/MotoristaTrancoso'));
const QuadradoTrancoso = lazy(() => import('@/pages/servicos/QuadradoTrancoso'));
const RioVerdeTrancoso = lazy(() => import('@/pages/servicos/RioVerdeTrancoso'));
const PitingaTrancoso = lazy(() => import('@/pages/servicos/PitingaTrancoso'));
const DiaristaPortoSeguro = lazy(() => import('@/pages/servicos/DiaristaPortoSeguro'));
const EletricistaPortoSeguro = lazy(() => import('@/pages/servicos/EletricistaPortoSeguro'));
const PiscineiroPortoSeguro = lazy(() => import('@/pages/servicos/PiscineiroPortoSeguro'));
const CozinheiroPortoSeguro = lazy(() => import('@/pages/servicos/CozinheiroPortoSeguro'));
const JardineiroPortoSeguro = lazy(() => import('@/pages/servicos/JardineiroPortoSeguro'));
const PedreiroPortoSeguro = lazy(() => import('@/pages/servicos/PedreiroPortoSeguro'));
const DiaristaCaraiva = lazy(() => import('@/pages/servicos/DiaristaCaraiva'));
const EletricistaCaraiva = lazy(() => import('@/pages/servicos/EletricistaCaraiva'));
const PiscineiroCaraiva = lazy(() => import('@/pages/servicos/PiscineiroCaraiva'));
const CozinheiroCaraiva = lazy(() => import('@/pages/servicos/CozinheiroCaraiva'));
const JardineiroCaraiva = lazy(() => import('@/pages/servicos/JardineiroCaraiva'));
const PedreiroCaraiva = lazy(() => import('@/pages/servicos/PedreiroCaraiva'));
const RelatorioDiarioPage = lazy(() => import('@/pages/RelatorioDiarioPage'));
const ServicosCategoria = lazy(() => import('@/pages/ServicosCategoria'));
const DestinoTrancoso = lazy(() => import('@/pages/destinos/Trancoso'));
const DestinoArraialDajuda = lazy(() => import('@/pages/destinos/ArraialDajuda'));
const DestinoPortoSeguro = lazy(() => import('@/pages/destinos/PortoSeguro'));
const DestinoCaraiva = lazy(() => import('@/pages/destinos/Caraiva'));
const TocaTrIAPage = lazy(() => import('@/pages/Assistentevirtual'));
const DestinoHub = lazy(() => import('@/pages/DestinoHub'));
const ServicoDestino = lazy(() => import('@/pages/ServicoDestino'));
const DJTrancoso = lazy(() => import('@/pages/servicos/DJTrancoso'));
const DJCaraiva = lazy(() => import('@/pages/servicos/DJCaraiva'));
const DJArraialDajuda = lazy(() => import('@/pages/servicos/DJArraialDajuda'));
const DJPortoSeguro = lazy(() => import('@/pages/servicos/DJPortoSeguro'));
const CasamentoTrancoso = lazy(() => import('@/pages/destinos/CasamentoTrancoso'));
const RevelionTrancoso = lazy(() => import('@/pages/destinos/RevelionTrancoso'));
const DiaristaArraialDajuda = lazy(() => import('@/pages/servicos/DiaristaArraialDajuda'));
const EletricistaArraialDajuda = lazy(() => import('@/pages/servicos/EletricistaArraialDajuda'));
const PiscineiroArraialDajuda = lazy(() => import('@/pages/servicos/PiscineiroArraialDajuda'));
const CozinheiroArraialDajuda = lazy(() => import('@/pages/servicos/CozinheiroArraialDajuda'));
const JardineiroArraialDajuda = lazy(() => import('@/pages/servicos/JardineiroArraialDajuda'));
const PedreiroArraialDajuda = lazy(() => import('@/pages/servicos/PedreiroArraialDajuda'));
const MorarTrancoso = lazy(() => import('@/pages/guides/MorarTrancoso'));
const RecomendadorPage = lazy(() => import('@/pages/Recomendador'));
const PrestadorFundadorPage = lazy(() => import('@/pages/PrestadorFundador'));
const CostaDoDescobrimentoPage = lazy(() => import('@/pages/CostaDoDescobrimento'));
const ParticiparPage = lazy(() => import('@/pages/Participar'));
const CampanhaRegionalPage = lazy(() => import('@/pages/admin/CampanhaRegional'));
const OAuthConsentPage = lazy(() => import('@/pages/OAuthConsent'));
const ConfiguracoesContaPage = lazy(() => import('@/pages/ConfiguracoesConta'));
const AjudaFaqPage = lazy(() => import('@/pages/AjudaFaq'));
const TermosDeUsoPage = lazy(() => import('@/pages/TermosDeUso'));

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
<Layout currentPageName={currentPageName}>{children}</Layout>
: <>{children}</>;

const pageVariants = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.22, ease: 'easeOut' } },
  exit: { opacity: 0, x: -16, transition: { duration: 0.18, ease: 'easeIn' } },
};

// Cada rota tem seu próprio ErrorBoundary — uma rota quebrada não derruba toda a app.
const AnimatedPage = ({ children }) => (
  <ErrorBoundary>
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  </ErrorBoundary>
);

// Fallback exibido enquanto um chunk de rota (lazy) é carregado.
const RouteFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-white">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-[#C1440E] rounded-full animate-spin"></div>
  </div>
);

// Rotas do "app" autenticado onde o tipo de conta (cliente/prestador/lojista)
// já é necessário. Fora dessa lista: páginas públicas/SEO, admin (gating
// próprio por role) e o /CadastroTipo em si — nunca redirecionadas por aqui.
const GATED_PATHS = [
  '/Dashboard', '/MeusPedidos', '/MeuPerfilPrestador', '/MinhaAgenda',
  '/MeusServicos', '/DashboardLojista', '/Financeiro', '/Chat',
  '/Assistentevirtual', '/Recomendador', '/configuracoes',
  
];

// Rodada 3, Tarefa 6: chaves de src/pages.config.js renderizadas pelo loop
// genérico abaixo (Object.entries(Pages)) que precisam de login — mesmo bug
// do /MeusPedidos corrigido no #126, aplicado às demais rotas autenticadas.
// Páginas públicas/SEO (ex.: Planos, ServicosCategoria, PrestadorPerfil,
// SejaPrestador, Manual, ConciergePage) ficam de fora de propósito.
const AUTHENTICATED_PAGE_KEYS = [
  'Financeiro', 'MeuPerfilPrestador', 'MinhaAgenda',
  'Dashboard', 'MeusServicos', 'Chat', 'DashboardLojista',
];

// Mesma guarda de login + exige role "admin" (verificado dentro do
// ProtectedRoute). Essas páginas não tinham checagem própria nenhuma.
const ADMIN_PAGE_KEYS = [
  'AdminAssinaturas', 'DiagnosticosCompletos', 'ManutencaoSistema',
  'MonitoringDashboard', 'AdminControleFinanceiro', 'AdminUserManagement',
  'Base44ReportViewer', 'Base44Templates', 'DeployDashboard',
];

// Rotas do chat IA in-platform suspenso (Rodada 3) — /AssistenteIA já
// redireciona para /Assistentevirtual antes de chegar aqui, então checar o
// destino final é suficiente. /Recomendador usa o agente nativo do Base44
// (base44.agents.*), não as funções de IA quebradas — não é o mesmo
// assistente, segue liberado.
const SUSPENDED_AI_CHAT_PATHS = ['/Assistentevirtual'];

const AuthenticatedApp = () => {
  const { isLoadingAuth, authError, isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#C1440E] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError?.type === 'user_not_registered') {
    return <UserNotRegisteredError />;
  }

  // Gate pós-cadastro: usuário autenticado sem user_type definido ainda não
  // escolheu cliente/prestador/lojista. Força a passagem por /CadastroTipo
  // antes de liberar as rotas do app (admins ficam de fora: role é separado
  // de user_type e não deve ficar preso nesse fluxo).
  const userTypeUndefined = !user?.user_type || user.user_type === 'indefinido';
  if (
    isAuthenticated &&
    user &&
    user.role !== 'admin' &&
    userTypeUndefined &&
    GATED_PATHS.includes(location.pathname)
  ) {
    return <Navigate to="/CadastroNovo" replace />;
  }

  // Chat IA suspenso (decisão do Tony, Rodada 3 — ver feature-flags.js):
  // qualquer usuário não-admin que tentar acessar o assistente volta pra home,
  // sem tela de erro. Admin mantém acesso para testes internos.
  if (
    AI_CHAT_SUSPENDED &&
    SUSPENDED_AI_CHAT_PATHS.includes(location.pathname) &&
    user?.role !== 'admin'
  ) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
    <ReveillonLanding
      siteName="Trancoso Resolve"
      utmSource="trancosoresolve"
      theme={{ bar: "#1D1B18", text: "#FFFFFF", buttonBg: "#C1440E", buttonText: "#FFFFFF" }}
    />
    <Suspense fallback={<RouteFallback />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path={REVEILLON_PATH} element={<div />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route path="/Home" element={<Navigate to="/" replace />} />
          <Route path="/" element={
            <LayoutWrapper currentPageName={mainPageKey}>
              <AnimatedPage><MainPage /></AnimatedPage>
            </LayoutWrapper>
          } />
          {Object.entries(Pages).map(([path, Page]) => {
            // /Assistentevirtual já tem rota própria protegida mais abaixo
            // (suspensão de chat IA) — não duplicar aqui.
            if (path === 'Assistentevirtual' || path === 'CadastroTipo') return null;
            // /MeusPedidos já tem guarda de autenticação própria dentro do
            // componente (ver PR #126) — não duplicar aqui.
            if (path === 'MeusPedidos') {
              return (
                <Route
                  key={path}
                  path={`/${path}`}
                  element={
                    <LayoutWrapper currentPageName={path}>
                      <AnimatedPage><Page /></AnimatedPage>
                    </LayoutWrapper>
                  }
                />
              );
            }

            const element = (
              <LayoutWrapper currentPageName={path}>
                <AnimatedPage><Page /></AnimatedPage>
              </LayoutWrapper>
            );

            if (ADMIN_PAGE_KEYS.includes(path)) {
              return (
                <Route key={path} element={<ProtectedRoute requireAdmin unauthenticatedElement={<Navigate to="/login" replace />} />}>
                  <Route path={`/${path}`} element={element} />
                </Route>
              );
            }

            if (AUTHENTICATED_PAGE_KEYS.includes(path)) {
              return (
                <Route key={path} element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
                  <Route path={`/${path}`} element={element} />
                </Route>
              );
            }

            return <Route key={path} path={`/${path}`} element={element} />;
          })}
          <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
            <Route path="/FilaVerificacao" element={
              <LayoutWrapper currentPageName="FilaVerificacao">
                <AnimatedPage><FilaVerificacaoPage /></AnimatedPage>
              </LayoutWrapper>
            } />
            <Route path="/AdminPagamentos" element={
              <LayoutWrapper currentPageName="AdminPagamentos">
                <AnimatedPage><AdminPagamentosPage /></AnimatedPage>
              </LayoutWrapper>
            } />
            <Route path="/AdminAntecedentes" element={
              <LayoutWrapper currentPageName="AdminAntecedentes">
                <AnimatedPage><AdminAntecedentesPage /></AnimatedPage>
              </LayoutWrapper>
            } />
          </Route>

          <Route path="/investidores" element={
            <AnimatedPage><InvestidoresPage /></AnimatedPage>
          } />

          <Route path="/ServicoLanding" element={
            <LayoutWrapper currentPageName="ServicoLanding">
              <AnimatedPage><ServicoLandingPage /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/SolicitacaoConfirmada" element={
            <LayoutWrapper currentPageName="SolicitacaoConfirmada">
              <AnimatedPage><SolicitacaoConfirmadaPage /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/About" element={
            <LayoutWrapper currentPageName="About">
              <AnimatedPage><AboutPage /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/Concierge" element={
            <LayoutWrapper currentPageName="Concierge">
              <AnimatedPage><ConciergePage /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/TocaConcierge" element={<Navigate to="/Concierge" replace />} />
          <Route path="/Contact" element={
            <LayoutWrapper currentPageName="Contact">
              <AnimatedPage><ContactPage /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
            <Route path="/Assistentevirtual" element={
              <AnimatedPage><TocaTrIAPage /></AnimatedPage>
            } />
          </Route>
          <Route path="/AssistenteIA" element={<Navigate to="/Assistentevirtual" replace />} />
          <Route path="/VerificacaoDocumento" element={<Navigate to="/CadastroNovo" replace />} />
          <Route path="/VerificacaoAntecedentes" element={<Navigate to="/CadastroNovo" replace />} />
          <Route path="/PoliticaDevolucoes" element={
            <LayoutWrapper currentPageName="PoliticaDevolucoes">
              <AnimatedPage><PoliticaDevolucoesPage /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/TermosDeServico" element={
            <LayoutWrapper currentPageName="TermosDeServico">
              <AnimatedPage><TermosDeServicoPage /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/AssinaturaConfirmada" element={
            <AnimatedPage><AssinaturaConfirmadaPage /></AnimatedPage>
          } />
          <Route element={<ProtectedRoute requireAdmin unauthenticatedElement={<Navigate to="/login" replace />} />}>
            <Route path="/admin/seo" element={
              <AnimatedPage><SeoDashboard /></AnimatedPage>
            } />
            <Route path="/admin/marketing" element={
              <AnimatedPage><ConfiguracaoMarketing /></AnimatedPage>
            } />
            <Route path="/admin/metricas" element={
              <LayoutWrapper currentPageName="AdminMetricas">
                <AnimatedPage><AdminMetricasPage /></AnimatedPage>
              </LayoutWrapper>
            } />
            <Route path="/admin/campanha-regional" element={
              <LayoutWrapper currentPageName="CampanhaRegional">
                <AnimatedPage><CampanhaRegionalPage /></AnimatedPage>
              </LayoutWrapper>
            } />
          </Route>
          <Route path="/servicos/diarista-trancoso" element={
            <LayoutWrapper currentPageName="DiaristaTrancoso">
              <AnimatedPage><DiaristaTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/eletricista-trancoso" element={
            <LayoutWrapper currentPageName="EletricistaTrancoso">
              <AnimatedPage><EletricistaTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/piscineiro-trancoso" element={
            <LayoutWrapper currentPageName="PiscineiroTrancoso">
              <AnimatedPage><PiscineiroTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/pedreiro-trancoso" element={
            <LayoutWrapper currentPageName="PedreiroTrancoso">
              <AnimatedPage><PedreiroTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/pintor-trancoso" element={
            <LayoutWrapper currentPageName="PintorTrancoso">
              <AnimatedPage><PintorTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/jardineiro-trancoso" element={
            <LayoutWrapper currentPageName="JardineiroTrancoso">
              <AnimatedPage><JardineiroTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/encanador-trancoso" element={
            <LayoutWrapper currentPageName="EncanadorTrancoso">
              <AnimatedPage><EncanadorTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/chef-trancoso" element={
            <LayoutWrapper currentPageName="ChefTrancoso">
              <AnimatedPage><ChefTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/seguranca-trancoso" element={
            <LayoutWrapper currentPageName="SegurancaTrancoso">
              <AnimatedPage><SegurancaTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/motorista-trancoso" element={
            <LayoutWrapper currentPageName="MotoristaTrancoso">
              <AnimatedPage><MotoristaTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/quadrado-trancoso" element={
            <LayoutWrapper currentPageName="QuadradoTrancoso">
              <AnimatedPage><QuadradoTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/rio-verde-trancoso" element={
            <LayoutWrapper currentPageName="RioVerdeTrancoso">
              <AnimatedPage><RioVerdeTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/pitinga-trancoso" element={
            <LayoutWrapper currentPageName="PitingaTrancoso">
              <AnimatedPage><PitingaTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/diarista-porto-seguro" element={
            <LayoutWrapper currentPageName="DiaristaPortoSeguro">
              <AnimatedPage><DiaristaPortoSeguro /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/eletricista-porto-seguro" element={
            <LayoutWrapper currentPageName="EletricistaPortoSeguro">
              <AnimatedPage><EletricistaPortoSeguro /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/piscineiro-porto-seguro" element={
            <LayoutWrapper currentPageName="PiscineiroPortoSeguro">
              <AnimatedPage><PiscineiroPortoSeguro /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/cozinheiro-porto-seguro" element={
            <LayoutWrapper currentPageName="CozinheiroPortoSeguro">
              <AnimatedPage><CozinheiroPortoSeguro /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/jardineiro-porto-seguro" element={
            <LayoutWrapper currentPageName="JardineiroPortoSeguro">
              <AnimatedPage><JardineiroPortoSeguro /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/pedreiro-porto-seguro" element={
            <LayoutWrapper currentPageName="PedreiroPortoSeguro">
              <AnimatedPage><PedreiroPortoSeguro /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/diarista-caraiva" element={
            <LayoutWrapper currentPageName="DiaristaCaraiva">
              <AnimatedPage><DiaristaCaraiva /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/eletricista-caraiva" element={
            <LayoutWrapper currentPageName="EletricistaCaraiva">
              <AnimatedPage><EletricistaCaraiva /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/piscineiro-caraiva" element={
            <LayoutWrapper currentPageName="PiscineiroCaraiva">
              <AnimatedPage><PiscineiroCaraiva /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/cozinheiro-caraiva" element={
            <LayoutWrapper currentPageName="CozinheiroCaraiva">
              <AnimatedPage><CozinheiroCaraiva /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/jardineiro-caraiva" element={
            <LayoutWrapper currentPageName="JardineiroCaraiva">
              <AnimatedPage><JardineiroCaraiva /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/pedreiro-caraiva" element={
            <LayoutWrapper currentPageName="PedreiroCaraiva">
              <AnimatedPage><PedreiroCaraiva /></AnimatedPage>
            </LayoutWrapper>
          } />


          {/* Serviços Arraial d'Ajuda */}
          <Route path="/servicos/diarista-arraial-dajuda" element={
            <LayoutWrapper currentPageName="DiaristaArraialDajuda">
              <AnimatedPage><DiaristaArraialDajuda /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/eletricista-arraial-dajuda" element={
            <LayoutWrapper currentPageName="EletricistaArraialDajuda">
              <AnimatedPage><EletricistaArraialDajuda /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/piscineiro-arraial-dajuda" element={
            <LayoutWrapper currentPageName="PiscineiroArraialDajuda">
              <AnimatedPage><PiscineiroArraialDajuda /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/cozinheiro-arraial-dajuda" element={
            <LayoutWrapper currentPageName="CozinheiroArraialDajuda">
              <AnimatedPage><CozinheiroArraialDajuda /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/jardineiro-arraial-dajuda" element={
            <LayoutWrapper currentPageName="JardineiroArraialDajuda">
              <AnimatedPage><JardineiroArraialDajuda /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/pedreiro-arraial-dajuda" element={
            <LayoutWrapper currentPageName="PedreiroArraialDajuda">
              <AnimatedPage><PedreiroArraialDajuda /></AnimatedPage>
            </LayoutWrapper>
          } />

          {/* Guide: Morar em Trancoso */}
          <Route path="/guides/morar-em-trancoso" element={
            <LayoutWrapper currentPageName="MorarTrancoso">
              <AnimatedPage><MorarTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />

          {/* Landing Prestador Fundador */}
          <Route path="/prestador-fundador" element={
            <LayoutWrapper currentPageName="PrestadorFundador">
              <AnimatedPage><PrestadorFundadorPage /></AnimatedPage>
            </LayoutWrapper>
          } />

          {/* Campanha Regional — Costa do Descobrimento */}
          <Route path="/costa-do-descobrimento" element={
            <LayoutWrapper currentPageName="CostaDoDescobrimento">
              <AnimatedPage><CostaDoDescobrimentoPage /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/participar" element={
            <LayoutWrapper currentPageName="Participar">
              <AnimatedPage><ParticiparPage /></AnimatedPage>
            </LayoutWrapper>
          } />

          <Route path="/oauth-consent" element={
            <AnimatedPage><OAuthConsentPage /></AnimatedPage>
          } />

          <Route path="/CadastroTipo" element={<Navigate to="/CadastroNovo" replace />} />
          <Route path="/Ajuda" element={<Navigate to="/ajuda" replace />} />
          <Route path="/AjudaFaq" element={<Navigate to="/ajuda" replace />} />
          <Route path="/FAQ" element={<Navigate to="/ajuda" replace />} />
          <Route path="/faq" element={<Navigate to="/ajuda" replace />} />
          <Route path="/Termos" element={<Navigate to="/TermosDeServico" replace />} />
          <Route path="/Privacidade" element={<Navigate to="/PoliticaPrivacidade" replace />} />
          {/* FAQ e Ajuda */}
          <Route path="/ajuda" element={
            <LayoutWrapper currentPageName="AjudaFaq">
              <AnimatedPage><AjudaFaqPage /></AnimatedPage>
            </LayoutWrapper>
          } />
          {/* Termos de Uso */}
          <Route path="/termos-de-uso" element={
            <LayoutWrapper currentPageName="TermosDeUso">
              <AnimatedPage><TermosDeUsoPage /></AnimatedPage>
            </LayoutWrapper>
          } />
          {/* Configurações da Conta (requer login) */}
          <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
            <Route path="/configuracoes" element={
              <LayoutWrapper currentPageName="ConfiguracoesConta">
                <AnimatedPage><ConfiguracoesContaPage /></AnimatedPage>
              </LayoutWrapper>
            } />
          </Route>

          {/* Recomendador de prestadores por IA */}
          <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
            <Route path="/Recomendador" element={
              <LayoutWrapper currentPageName="Recomendador">
                <AnimatedPage><RecomendadorPage /></AnimatedPage>
              </LayoutWrapper>
            } />
          </Route>

          {/* Novas páginas: DJ, Casamento, Réveillon */}
          <Route path="/servicos/dj-trancoso" element={
            <LayoutWrapper currentPageName="DJTrancoso">
              <AnimatedPage><DJTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/dj-caraiva" element={
            <LayoutWrapper currentPageName="DJCaraiva">
              <AnimatedPage><DJCaraiva /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/dj-arraial-dajuda" element={
            <LayoutWrapper currentPageName="DJArraialDajuda">
              <AnimatedPage><DJArraialDajuda /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/servicos/dj-porto-seguro" element={
            <LayoutWrapper currentPageName="DJPortoSeguro">
              <AnimatedPage><DJPortoSeguro /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/destinos/casamento-trancoso" element={
            <LayoutWrapper currentPageName="CasamentoTrancoso">
              <AnimatedPage><CasamentoTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/destinos/reveillon-trancoso" element={
            <LayoutWrapper currentPageName="RevelionTrancoso">
              <AnimatedPage><RevelionTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />

          {/* URLs limpas por destino */}
          <Route path="/trancoso" element={
            <LayoutWrapper currentPageName="DestinoTrancoso">
              <AnimatedPage><DestinoTrancoso /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/arraial-dajuda" element={
            <LayoutWrapper currentPageName="DestinoArraialDajuda">
              <AnimatedPage><DestinoArraialDajuda /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/porto-seguro" element={
            <LayoutWrapper currentPageName="DestinoPortoSeguro">
              <AnimatedPage><DestinoPortoSeguro /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/caraiva" element={
            <LayoutWrapper currentPageName="DestinoCaraiva">
              <AnimatedPage><DestinoCaraiva /></AnimatedPage>
            </LayoutWrapper>
          } />

          {/* Aliases com hífen → redirect para CamelCase */}
          <Route path="/como-funciona" element={<Navigate to="/ComoFunciona" replace />} />
          <Route path="/seja-prestador" element={<Navigate to="/SejaPrestador" replace />} />
          <Route path="/servicos" element={<Navigate to="/ServicosCategoria" replace />} />
          <Route path="/Servicos" element={<Navigate to="/ServicosCategoria" replace />} />
          <Route path="/sobre" element={<Navigate to="/About" replace />} />
          <Route path="/contato" element={<Navigate to="/Contact" replace />} />
          <Route path="/planos" element={<Navigate to="/Planos" replace />} />
          <Route path="/politica-privacidade" element={<Navigate to="/PoliticaPrivacidade" replace />} />

          {/* Aliases CamelCase → slugs canônicos com hífen (BUG #2) */}
          <Route path="/Trancoso" element={<Navigate to="/trancoso" replace />} />
          <Route path="/PortoSeguro" element={<Navigate to="/porto-seguro" replace />} />
          <Route path="/Caraiva" element={<Navigate to="/caraiva" replace />} />
          <Route path="/ArraialdAjuda" element={<Navigate to="/arraial-dajuda" replace />} />
          <Route path="/ArraialDAjuda" element={<Navigate to="/arraial-dajuda" replace />} />
          <Route path="/ArraialDajuda" element={<Navigate to="/arraial-dajuda" replace />} />
          {/* Redirect permanente da URL legada do Réveillon (era indexada) para a URL limpa */}
          <Route path="/RevelionTrancoso" element={<Navigate to="/destinos/reveillon-trancoso" replace />} />

          {/* Aliases sem barra para garantir acesso em hosting estático */}
          <Route path="/servicos-diarista-trancoso" element={<LayoutWrapper currentPageName="DiaristaTrancoso"><AnimatedPage><DiaristaTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-eletricista-trancoso" element={<LayoutWrapper currentPageName="EletricistaTrancoso"><AnimatedPage><EletricistaTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-piscineiro-trancoso" element={<LayoutWrapper currentPageName="PiscineiroTrancoso"><AnimatedPage><PiscineiroTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-pedreiro-trancoso" element={<LayoutWrapper currentPageName="PedreiroTrancoso"><AnimatedPage><PedreiroTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-pintor-trancoso" element={<LayoutWrapper currentPageName="PintorTrancoso"><AnimatedPage><PintorTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-jardineiro-trancoso" element={<LayoutWrapper currentPageName="JardineiroTrancoso"><AnimatedPage><JardineiroTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-encanador-trancoso" element={<LayoutWrapper currentPageName="EncanadorTrancoso"><AnimatedPage><EncanadorTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-chef-trancoso" element={<LayoutWrapper currentPageName="ChefTrancoso"><AnimatedPage><ChefTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-seguranca-trancoso" element={<LayoutWrapper currentPageName="SegurancaTrancoso"><AnimatedPage><SegurancaTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-motorista-trancoso" element={<LayoutWrapper currentPageName="MotoristaTrancoso"><AnimatedPage><MotoristaTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-quadrado-trancoso" element={<LayoutWrapper currentPageName="QuadradoTrancoso"><AnimatedPage><QuadradoTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-rio-verde-trancoso" element={<LayoutWrapper currentPageName="RioVerdeTrancoso"><AnimatedPage><RioVerdeTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-pitinga-trancoso" element={<LayoutWrapper currentPageName="PitingaTrancoso"><AnimatedPage><PitingaTrancoso /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-diarista-porto-seguro" element={<LayoutWrapper currentPageName="DiaristaPortoSeguro"><AnimatedPage><DiaristaPortoSeguro /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-eletricista-porto-seguro" element={<LayoutWrapper currentPageName="EletricistaPortoSeguro"><AnimatedPage><EletricistaPortoSeguro /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-piscineiro-porto-seguro" element={<LayoutWrapper currentPageName="PiscineiroPortoSeguro"><AnimatedPage><PiscineiroPortoSeguro /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-cozinheiro-porto-seguro" element={<LayoutWrapper currentPageName="CozinheiroPortoSeguro"><AnimatedPage><CozinheiroPortoSeguro /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-jardineiro-porto-seguro" element={<LayoutWrapper currentPageName="JardineiroPortoSeguro"><AnimatedPage><JardineiroPortoSeguro /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-pedreiro-porto-seguro" element={<LayoutWrapper currentPageName="PedreiroPortoSeguro"><AnimatedPage><PedreiroPortoSeguro /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-diarista-caraiva" element={<LayoutWrapper currentPageName="DiaristaCaraiva"><AnimatedPage><DiaristaCaraiva /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-eletricista-caraiva" element={<LayoutWrapper currentPageName="EletricistaCaraiva"><AnimatedPage><EletricistaCaraiva /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-piscineiro-caraiva" element={<LayoutWrapper currentPageName="PiscineiroCaraiva"><AnimatedPage><PiscineiroCaraiva /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-cozinheiro-caraiva" element={<LayoutWrapper currentPageName="CozinheiroCaraiva"><AnimatedPage><CozinheiroCaraiva /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-jardineiro-caraiva" element={<LayoutWrapper currentPageName="JardineiroCaraiva"><AnimatedPage><JardineiroCaraiva /></AnimatedPage></LayoutWrapper>} />
          <Route path="/servicos-pedreiro-caraiva" element={<LayoutWrapper currentPageName="PedreiroCaraiva"><AnimatedPage><PedreiroCaraiva /></AnimatedPage></LayoutWrapper>} />

          <Route path="/destinos/trancoso" element={<Navigate to="/trancoso" replace />} />
          <Route path="/destinos/arraial-dajuda" element={<Navigate to="/arraial-dajuda" replace />} />
          <Route path="/destinos/porto-seguro" element={<Navigate to="/porto-seguro" replace />} />
          <Route path="/destinos/caraiva" element={<Navigate to="/caraiva" replace />} />

          <Route path="/RelatorioDiario" element={
            <AnimatedPage><RelatorioDiarioPage /></AnimatedPage>
          } />
          <Route path="/ServicosCategoria" element={
            <LayoutWrapper currentPageName="ServicosCategoria">
              <AnimatedPage><ServicosCategoria /></AnimatedPage>
            </LayoutWrapper>
          } />

          {/* Hubs de destino e páginas categoria × destino — devem vir antes do catch-all */}
          <Route path="/:destino/:categoria" element={
            <LayoutWrapper currentPageName="ServicoDestino">
              <AnimatedPage><ServicoDestino /></AnimatedPage>
            </LayoutWrapper>
          } />
          <Route path="/:destino" element={
            <LayoutWrapper currentPageName="DestinoHub">
              <AnimatedPage><DestinoHub /></AnimatedPage>
            </LayoutWrapper>
          } />

          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
    </>
  );
};

function App() {
  const [consent, setConsent] = useState(() => readConsent());

  useEffect(() => {
    reportWebVitals();
    measurePageLoad();
  }, []);

  useEffect(() => {
    if (consent) activateOptionalTracking(consent);
    const handleConsentChange = (event) => setConsent(event.detail);
    window.addEventListener(CONSENT_CHANGED_EVENT, handleConsentChange);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, handleConsentChange);
  }, [consent]);

  return (
    <AppProvider>
      <ErrorBoundary>
        <AuthProvider>
          <QueryClientProvider client={queryClientInstance}>
            <Router>
              <NavigationTracker />
              <AndroidBackHandler />
              <AndroidBottomTabsPreserver />
              <AuthenticatedApp />
              <WhatsAppStickyBar serviceLabel="um profissional" />
              {consent?.analytics && <Analytics />}
              {consent?.analytics && <SpeedInsights />}
            </Router>
            <Toaster />
            {import.meta.env.DEV && <VisualEditAgent />}
          </QueryClientProvider>
        </AuthProvider>
      </ErrorBoundary>
    </AppProvider>
  )
}

export default App