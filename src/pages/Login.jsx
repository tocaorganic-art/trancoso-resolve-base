import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import TwoFactorVerification from "@/components/auth/TwoFactorVerification";
import { motion } from "framer-motion";

export default function Login() {
  const [twoFAState, setTwoFAState] = useState(null); // null | { maskedEmail }
  const [showEmailForm, setShowEmailForm] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const fromPath = location.state?.from?.pathname || null;

  useEffect(() => {
    document.title = 'Entrar | Trancoso Resolve';
    const desc = 'Acesse sua conta na Trancoso Resolve para contratar ou gerenciar seus serviços em Trancoso, Bahia.';
    let m = document.querySelector('meta[name="description"]');
    if (m) m.content = desc;

    // Check if we just returned from OAuth and user needs 2FA
    checkPostLoginUser();
  }, []);

  const checkPostLoginUser = async () => {
    try {
      const user = await base44.auth.me();
      if (!user) return;

      // Already verified this session
      if (sessionStorage.getItem('2fa_verified') === 'true') {
        redirectAfterLogin(user);
        return;
      }

      // Only require 2FA for prestadores who have it enabled
      if (user.user_type === 'prestador' && user.two_fa_enabled) {
        const res = await base44.functions.invoke('twoFactor', { action: 'send' });
        setTwoFAState({ maskedEmail: res?.data?.maskedEmail || user.email });
        return;
      }

      redirectAfterLogin(user);
    } catch {
      // Not logged in yet, show login buttons
    }
  };

  const redirectAfterLogin = (user) => {
    if (!user) { window.location.href = "/"; return; }
    if (!user.user_type || user.user_type === "indefinido") {
      window.location.href = "/CadastroNovo";
      return;
    }
    if (fromPath && fromPath !== '/login') {
      window.location.href = fromPath;
      return;
    }
    if (user.user_type === "prestador") {
      window.location.href = "/MeuPerfilPrestador";
    } else if (user.user_type === "cliente") {
      window.location.href = "/MeusPedidos";
    } else {
      window.location.href = "/";
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await base44.auth.loginViaEmailPassword(email.trim(), password);
      const user = await base44.auth.me();
      if (user?.user_type === "prestador" && user.two_fa_enabled && sessionStorage.getItem("2fa_verified") !== "true") {
        const res = await base44.functions.invoke("twoFactor", { action: "send" });
        setTwoFAState({ maskedEmail: res?.data?.maskedEmail || user.email });
        return;
      }
      redirectAfterLogin(user);
    } catch (err) {
      setError(err?.message || "E-mail ou senha incorretos. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };


  if (twoFAState) {
    return (
      <TwoFactorVerification
        maskedEmail={twoFAState.maskedEmail}
        onSuccess={async () => {
          const user = await base44.auth.me();
          redirectAfterLogin(user);
        }}
        onCancel={() => {
          base44.auth.logout('/login');
        }}
      />
    );
  }

  return (
    <AuthLayout
      icon={LogIn}
      title="Bem-vindo(a)"
      subtitle="Entre com sua conta para continuar"
      footer={
        <>
          Não tem conta?{" "}
          <a href="/CadastroNovo" className="text-orange-400 font-medium hover:underline">
            Criar conta
          </a>
        </>
      }
    >
      <div className="space-y-3">
        {showEmailForm ? (
          <form onSubmit={handleEmailLogin} className="space-y-3" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-sm text-muted-foreground mb-1.5">E-mail</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full h-12 rounded-lg bg-muted/50 border border-border px-4 text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-sm text-muted-foreground mb-1.5">Senha</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha"
                className="w-full h-12 rounded-lg bg-muted/50 border border-border px-4 text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-orange-500"
              />
            </div>
            {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-sm font-medium bg-linear-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-900/30"
            >
              <LogIn className="w-5 h-5 mr-2" />
              {loading ? "Entrando..." : "Entrar"}
            </Button>
            <a href="/forgot-password" className="block text-center text-sm text-orange-400 font-medium hover:underline">
              Esqueceu a senha?
            </a>
          </form>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.45 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            <Button
              className="w-full h-12 text-sm font-medium bg-linear-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-900/30"
              onClick={() => setShowEmailForm(true)}
            >
              <LogIn className="w-5 h-5 mr-2" />
              Entrar com Email
            </Button>
          </motion.div>
        )}

      </div>
    </AuthLayout>
  );
}