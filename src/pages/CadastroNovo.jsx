import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { withTimeout } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Briefcase, Building2, Loader2, Mail, User, UserPlus } from 'lucide-react';
import LeadPrestadorForm from '@/components/leads/LeadPrestadorForm';
import { avisarNovoCadastro } from '@/lib/avisoInteresse';
import PortfolioGallery from '@/components/perfil/PortfolioGallery';
import TwoFactorVerification from '@/components/auth/TwoFactorVerification';

const OCUPACOES = [
  'Limpeza', 'Garçom', 'Pedreiro', 'Jardinagem', 'Babá',
  'Eletricista', 'Encanador', 'Pintor', 'Cozinheiro', 'Piscineiro',
  'DJ', 'Motorista', 'Segurança', 'Outro',
];

const REGIOES = ['Trancoso', 'Caraíva', "Arraial d'Ajuda", 'Porto Seguro', 'Outra região'];

const inputClass = 'bg-background border-border text-foreground placeholder:text-muted-foreground';

function ErrorBox({ message }) {
  return message ? (
    <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm font-medium text-red-600 dark:text-red-400">
      {message}
    </div>
  ) : null;
}

export default function CadastroNovo() {
  const [mode, setMode] = useState('criar'); // criar | entrar | codigo | perfil
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [twoFAState, setTwoFAState] = useState(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');

  const [tipoConta, setTipoConta] = useState('prestador');
  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [ocupacao, setOcupacao] = useState('');
  const [regiao, setRegiao] = useState('Trancoso');
  const [especialidades, setEspecialidades] = useState('');
  const [fotos, setFotos] = useState([]);
  const [empresa, setEmpresa] = useState(false);
  const [razaoSocial, setRazaoSocial] = useState('');
  const [nomeFantasia, setNomeFantasia] = useState('');
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    document.title = 'Cadastro | Trancoso Resolve';
    const desc = 'Crie sua conta na Trancoso Resolve com e-mail e senha. Profissionais da nossa rede, com disponibilidade confirmada por data.';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = desc;
    checkCurrentUser();
  }, []);

  const applyUser = (current) => {
    setUser(current);
    setEmail(current?.email || '');
    setNome(current?.full_name || '');
    if (current?.user_type && current.user_type !== 'indefinido') {
      setTipoConta(current.user_type);
    }
    setMode('perfil');
  };

  const maybeRequireTwoFactor = async (current) => {
    if (
      current?.user_type === 'prestador' &&
      current.two_fa_enabled &&
      sessionStorage.getItem('2fa_verified') !== 'true'
    ) {
      const res = await base44.functions.invoke('twoFactor', { action: 'send' });
      setTwoFAState({ maskedEmail: res?.data?.maskedEmail || current.email, user: current });
      return true;
    }
    return false;
  };

  const checkCurrentUser = async () => {
    try {
      const current = await base44.auth.me();
      if (current?.email) {
        if (!(await maybeRequireTwoFactor(current))) applyUser(current);
      }
    } catch {
      // Sem sessão: mostra criar conta e entrar por e-mail.
    } finally {
      setChecking(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('As senhas não correspondem.');
      return;
    }
    setLoading(true);
    try {
      await withTimeout(base44.auth.register({ email: email.trim(), password }));
      setMode('codigo');
    } catch (err) {
      setError(err?.message || 'Não foi possível criar a conta agora. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await withTimeout(base44.auth.verifyOtp({ email: email.trim(), otpCode }));
      if (result?.access_token) base44.auth.setToken(result.access_token);
      const current = await base44.auth.me();
      applyUser(current || { email: email.trim() });
    } catch (err) {
      setError(err?.message || 'Código inválido. Confira o e-mail e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    try {
      await base44.auth.resendOtp(email.trim());
    } catch (err) {
      setError(err?.message || 'Não foi possível reenviar o código agora.');
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await withTimeout(base44.auth.loginViaEmailPassword(email.trim(), password));
      const current = await base44.auth.me();
      if (!(await maybeRequireTwoFactor(current))) applyUser(current);
    } catch (err) {
      setError(err?.message || 'E-mail ou senha incorretos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const savePrestador = async (currentEmail, currentName) => {
    const providerData = {
      full_name: nome.trim() || currentName || '',
      email: currentEmail,
      phone: whatsapp.replace(/\D/g, ''),
      occupation: ocupacao || 'Outro',
      specialties: especialidades.split(',').map((item) => item.trim()).filter(Boolean),
      portfolio_images: fotos,
      location: { city: regiao },
    };
    const providers = await withTimeout(base44.entities.ServiceProvider.filter({ created_by: currentEmail }));
    if (providers?.length) {
      await withTimeout(base44.entities.ServiceProvider.update(providers[0].id, providerData));
    } else {
      await withTimeout(base44.entities.ServiceProvider.create(providerData));
    }
    // Aviso à equipe (adm@) do novo cadastro; falha aqui não bloqueia o prestador.
    avisarNovoCadastro({
      nome: providerData.full_name,
      whatsapp: providerData.phone,
      email: currentEmail,
      ocupacao: providerData.occupation,
      regiao,
      especialidades,
    }).catch(() => {});
    try {
      await withTimeout(base44.functions.invoke('criarTrialPrestador', {
        user_email: currentEmail,
        user_name: providerData.full_name,
      }));
    } catch {
      localStorage.setItem('trial_pendente', 'true');
    }
  };

  const saveClienteEmpresa = async (currentEmail) => {
    if (!empresa) return;
    const profileData = {
      tipo_pessoa: 'pj',
      razao_social: razaoSocial.trim(),
      nome_fantasia: nomeFantasia.trim(),
      fotos_trabalho_empresa: fotos,
    };
    try {
      const profiles = await withTimeout(base44.entities.ClientProfile.filter({ created_by: currentEmail }));
      if (profiles?.length) {
        await withTimeout(base44.entities.ClientProfile.update(profiles[0].id, profileData));
      } else {
        await withTimeout(base44.entities.ClientProfile.create(profileData));
      }
    } catch (err) {
      console.warn('[CadastroNovo] Perfil de empresa não salvo:', err);
    }
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!consent) {
      setError('Confirme o aceite para continuar.');
      return;
    }
    if (tipoConta === 'prestador' && (!nome.trim() || whatsapp.replace(/\D/g, '').length < 10 || !ocupacao)) {
      setError('Informe nome, WhatsApp com DDD e ocupação.');
      return;
    }
    setLoading(true);
    try {
      const current = user?.email ? user : await base44.auth.me();
      const currentEmail = current?.email || email.trim();
      if (tipoConta === 'prestador') await savePrestador(currentEmail, current?.full_name);
      if (tipoConta === 'cliente') await saveClienteEmpresa(currentEmail);
      await withTimeout(base44.auth.updateMe({ user_type: tipoConta }));
      if (tipoConta === 'prestador') {
        localStorage.setItem('user_type_prestador_pendente', Date.now().toString());
        window.location.replace('/MeuPerfilPrestador');
      } else if (tipoConta === 'lojista') {
        localStorage.setItem('user_type_lojista_pendente', Date.now().toString());
        window.location.replace('/DashboardLojista');
      } else {
        window.location.replace('/MeusPedidos');
      }
    } catch (err) {
      setError(err?.message || 'Não foi possível salvar seu cadastro agora. Tente novamente.');
      setLoading(false);
    }
  };

  if (twoFAState) {
    return (
      <TwoFactorVerification
        maskedEmail={twoFAState.maskedEmail}
        onSuccess={() => {
          const current = twoFAState.user;
          setTwoFAState(null);
          applyUser(current);
        }}
        onCancel={() => base44.auth.logout('/CadastroNovo')}
      />
    );
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <Card className="shadow-2xl">
          <CardContent className="p-6 md:p-10">
            <div className="mb-8 text-center">
              <UserPlus className="mx-auto mb-3 h-10 w-10 text-orange-500" />
              <h1 className="text-3xl font-bold text-foreground">Cadastro Trancoso Resolve</h1>
              <p className="mt-2 text-muted-foreground">
                Oferta única: cadastre-se grátis até 12/01/2027, sem cartão e sem renovação automática. Depois, plano Profissional de R$ 59,99 por mês somente se você optar por assinar, sem comissão sobre serviços.
              </p>
            </div>

            {mode !== 'perfil' && mode !== 'codigo' && (
              <div className="mb-6 grid grid-cols-2 gap-3">
                <Button type="button" variant={mode === 'criar' ? 'default' : 'outline'} onClick={() => { setMode('criar'); setError(''); }}>
                  Criar conta
                </Button>
                <Button type="button" variant={mode === 'entrar' ? 'default' : 'outline'} onClick={() => { setMode('entrar'); setError(''); }}>
                  Já tenho conta
                </Button>
              </div>
            )}

            <ErrorBox message={error} />

            {(mode === 'criar' || mode === 'entrar') && (
              <form onSubmit={mode === 'criar' ? handleRegister : handleLogin} className="mt-4 space-y-4">
                <div>
                  <Label htmlFor="cadastro-email">E-mail</Label>
                  <Input id="cadastro-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" className={inputClass} />
                </div>
                <div>
                  <Label htmlFor="cadastro-senha">Senha</Label>
                  <Input id="cadastro-senha" type="password" autoComplete={mode === 'criar' ? 'new-password' : 'current-password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Sua senha" className={inputClass} />
                </div>
                {mode === 'criar' && (
                  <div>
                    <Label htmlFor="cadastro-confirmar">Confirmar senha</Label>
                    <Input id="cadastro-confirmar" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repita a senha" className={inputClass} />
                  </div>
                )}
                <Button type="submit" disabled={loading} className="w-full bg-orange-600 text-white hover:bg-orange-700">
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
                  {mode === 'criar' ? 'Criar conta e receber código' : 'Entrar com e-mail e senha'}
                </Button>
                {mode === 'entrar' && (
                  <Link to="/forgot-password" className="block text-center text-sm font-medium text-orange-600 hover:underline">
                    Esqueceu a senha?
                  </Link>
                )}
              </form>
            )}

            {mode === 'codigo' && (
              <form onSubmit={handleVerifyOtp} className="mt-4 space-y-4">
                <p className="text-center text-muted-foreground">Enviamos um código para {email}. Digite o código para continuar.</p>
                <div>
                  <Label htmlFor="cadastro-codigo">Código do e-mail</Label>
                  <Input id="cadastro-codigo" inputMode="numeric" autoComplete="one-time-code" required maxLength={6} value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" className={`${inputClass} text-center text-xl tracking-widest`} />
                </div>
                <Button type="submit" disabled={loading || otpCode.length < 6} className="w-full bg-orange-600 text-white hover:bg-orange-700">
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Confirmar código
                </Button>
                <button type="button" onClick={handleResendOtp} className="w-full text-sm font-medium text-orange-600 hover:underline">
                  Reenviar código
                </button>
              </form>
            )}

            {mode === 'perfil' && (
              <form onSubmit={handleProfileSubmit} className="mt-4 space-y-5">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {[
                    { value: 'prestador', icon: Briefcase, title: 'Sou prestador', desc: 'Ofereço serviços' },
                    { value: 'cliente', icon: User, title: 'Sou cliente', desc: 'Quero contratar' },
                    { value: 'lojista', icon: Building2, title: 'Sou lojista', desc: 'Tenho negócio local' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setTipoConta(option.value)}
                      className={`rounded-xl border-2 p-4 text-left ${tipoConta === option.value ? 'border-orange-500 bg-orange-500/5' : 'border-border'}`}
                    >
                      <option.icon className="mb-2 h-6 w-6 text-orange-500" />
                      <span className="block font-semibold text-foreground">{option.title}</span>
                      <span className="text-sm text-muted-foreground">{option.desc}</span>
                    </button>
                  ))}
                </div>

                <div>
                  <Label htmlFor="cadastro-nome">Nome</Label>
                  <Input id="cadastro-nome" required={tipoConta === 'prestador'} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" className={inputClass} />
                </div>

                {tipoConta === 'prestador' && (
                  <>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <Label htmlFor="cadastro-whatsapp">WhatsApp com DDD</Label>
                        <Input id="cadastro-whatsapp" type="tel" autoComplete="tel" required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="(73) 90000-0000" className={inputClass} />
                      </div>
                      <div>
                        <Label htmlFor="cadastro-ocupacao">Ocupação</Label>
                        <select id="cadastro-ocupacao" required value={ocupacao} onChange={(e) => setOcupacao(e.target.value)} className="h-10 w-full rounded-md border border-border bg-background px-3 text-foreground">
                          <option value="">Selecione</option>
                          {OCUPACOES.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <Label htmlFor="cadastro-regiao">Região onde atende</Label>
                        <select id="cadastro-regiao" value={regiao} onChange={(e) => setRegiao(e.target.value)} className="h-10 w-full rounded-md border border-border bg-background px-3 text-foreground">
                          {REGIOES.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                      </div>
                      <div>
                        <Label htmlFor="cadastro-especialidades">Especialidades</Label>
                        <Input id="cadastro-especialidades" value={especialidades} onChange={(e) => setEspecialidades(e.target.value)} placeholder="Ex.: café da manhã, almoço" className={inputClass} />
                      </div>
                    </div>
                    <div>
                      <Label className="mb-2 block">Fotos de trabalhos seus</Label>
                      <PortfolioGallery images={fotos} onChange={setFotos} />
                    </div>
                  </>
                )}

                {tipoConta === 'cliente' && (
                  <>
                    <label className="flex items-start gap-3 rounded-xl border border-border p-4">
                      <input type="checkbox" checked={empresa} onChange={(e) => setEmpresa(e.target.checked)} className="mt-1 h-4 w-4 accent-orange-600" />
                      <span className="text-sm text-muted-foreground">Represento uma empresa e quero salvar os dados dela.</span>
                    </label>
                    {empresa && (
                      <>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <div>
                            <Label htmlFor="cadastro-razao">Razão social</Label>
                            <Input id="cadastro-razao" value={razaoSocial} onChange={(e) => setRazaoSocial(e.target.value)} className={inputClass} />
                          </div>
                          <div>
                            <Label htmlFor="cadastro-fantasia">Nome fantasia</Label>
                            <Input id="cadastro-fantasia" value={nomeFantasia} onChange={(e) => setNomeFantasia(e.target.value)} className={inputClass} />
                          </div>
                        </div>
                        <div>
                          <Label className="mb-2 block">Fotos da empresa</Label>
                          <PortfolioGallery images={fotos} onChange={setFotos} />
                        </div>
                      </>
                    )}
                  </>
                )}

                <label className="flex items-start gap-3 rounded-xl border border-border p-4">
                  <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-orange-600" />
                  <span className="text-sm text-muted-foreground">
                    Li e aceito os{' '}
                    <Link to="/TermosDeServico" className="text-orange-700 underline">Termos de Serviço</Link>{' '}e a{' '}
                    <Link to="/PoliticaPrivacidade" className="text-orange-700 underline">Política de Privacidade</Link>, e autorizo o armazenamento dos meus dados para uso da conta.
                  </span>
                </label>

                <Button type="submit" disabled={loading} className="w-full bg-orange-600 text-white hover:bg-orange-700">
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Salvar e continuar
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {mode !== 'perfil' && <LeadPrestadorForm />}
      </div>
    </div>
  );
}
