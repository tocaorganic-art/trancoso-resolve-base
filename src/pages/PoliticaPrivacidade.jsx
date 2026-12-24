import { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function PoliticaPrivacidade() {
  useEffect(() => {
    document.title = 'Política de Privacidade | Trancoso Resolve';
    const meta = document.querySelector('meta[name="description"]') || 
                 (() => { const m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); return m; })();
    meta.content = 'Política de Privacidade e Proteção de Dados da Trancoso Resolve. LGPD em conformidade.';
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-4xl font-bold mb-8"
        >Política de Privacidade</motion.h1>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">1. Introdução</h2>
          <p>
            A Trancoso Resolve ("Plataforma") respeita sua privacidade e está comprometida com a proteção de seus dados pessoais de acordo com a Lei Geral de Proteção de Dados (LGPD: Lei 13.709/2018).
          </p>
          <p>
            A Plataforma é operada por <strong>Toca Experience Inova Simples (I.S.)</strong>, CNPJ <strong>68.662.845/0001-86</strong>, com sede em R. Alameda Bom Jesus, 7, Trancoso, Porto Seguro/BA, CEP 46.098-000, controladora dos dados pessoais tratados nos termos desta Política, nos termos do art. 9º da LGPD.
          </p>
          <h3 className="text-xl font-semibold text-foreground mt-6">Encarregado de Dados (DPO)</h3>
          <p>
            O canal de contato com o Encarregado de Proteção de Dados (DPO) da Plataforma, nos termos do art. 41 da LGPD, é: <strong>privacidade@trancosoresolve.com.br</strong>.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">2. Dados Coletados</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Informações de cadastro: nome, e-mail e, conforme o perfil, WhatsApp, ocupação, região de atendimento, especialidades, fotos de trabalhos ou da empresa e dados da empresa informados pelo usuário</li>
            <li>Dados do prestador exibidos no perfil: nome, ocupação, região, especialidades, fotos e descrição informados no cadastro</li>
            <li>Dados necessários para assinatura opcional após o período gratuito, quando o usuário optar por assinar</li>
            <li>Dados de navegação e uso da plataforma (via Google Analytics)</li>
            <li>Comunicações e mensagens entre usuários</li>
          </ul>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">3. Finalidade do Tratamento</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Criar e gerenciar sua conta</li>
            <li>Gerenciar a assinatura opcional após 12/01/2027, quando o usuário optar por assinar</li>
            <li>Organização do perfil e confirmação de disponibilidade por data</li>
            <li>Melhorar a experiência do usuário</li>
            <li>Conformidade legal e combate ao abuso</li>
          </ul>
          <h3 className="text-xl font-semibold text-foreground mt-6">Bases Legais do Tratamento (art. 7º da LGPD)</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Consentimento:</strong> marketing, cookies de analytics e comunicações opcionais.</li>
            <li><strong>Execução de contrato:</strong> criação de conta, cadastro de prestador/cliente, assinatura de planos e processamento de pagamentos.</li>
            <li><strong>Legítimo interesse:</strong> segurança da plataforma, prevenção a fraudes e combate ao abuso.</li>
            <li><strong>Cumprimento de obrigação legal ou regulatória:</strong> retenção de dados fiscais/financeiros pelo prazo exigido em lei (ver seção 6: Retenção de Dados).</li>
          </ul>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">4. Armazenamento e Segurança</h2>
          <p>
            Seus dados são armazenados em servidores seguros com criptografia HTTPS em trânsito. O cadastro não pede CPF, RG nem data de nascimento. O pagamento do serviço é direto entre cliente e prestador e não é processado pela plataforma.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">5. Direitos do Usuário (LGPD)</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Acesso:</strong> Direito de acessar seus dados pessoais</li>
            <li><strong>Correção:</strong> Direito de corrigir dados imprecisos</li>
            <li><strong>Exclusão:</strong> Direito ao "direito ao esquecimento"</li>
            <li><strong>Portabilidade:</strong> Direito de receber dados em formato estruturado</li>
            <li><strong>Revogação:</strong> Direito de revogar consentimento</li>
          </ul>
          <p className="mt-4">Para exercer esses direitos, contacte: <strong>privacidade@trancosoresolve.com.br</strong></p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">6. Retenção de Dados</h2>
          <p>
            Mantemos seus dados enquanto sua conta estiver ativa. Após exclusão, dados são retidos conforme exigências legais (ex: 5 anos para registros financeiros).
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">6.1 Compartilhamentos</h2>
          <p>Dados podem ser compartilhados somente quando necessários para operar a conta e o serviço: com a infraestrutura da plataforma, com prestadores ou clientes envolvidos em um pedido, com o WhatsApp quando o contato é feito por esse canal, com ferramentas de análise mediante consentimento e com autoridades quando houver obrigação legal. Não vendemos dados pessoais.</p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">7. Cookies</h2>
          <p>
            Usamos cookies para análise de tráfego (Google Analytics) e funcionalidade da plataforma. Você pode aceitar ou rejeitar cookies no banner de consentimento exibido ao acessar o site.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">8. Alterações nesta Política</h2>
          <p>
            Podemos atualizar esta política periodicamente. A data da última atualização é mostrada abaixo.
          </p>
          <p className="text-sm text-muted-foreground">Última atualização: 16 de dezembro de 2026</p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">9. Contato</h2>
          <p>
            Para dúvidas sobre privacidade: <strong>privacidade@trancosoresolve.com.br</strong>
          </p>
        </motion.section>
      </div>
    </div>
  );
}