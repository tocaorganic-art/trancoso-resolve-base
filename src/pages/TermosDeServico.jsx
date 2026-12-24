import { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function TermosDeServico() {
  useEffect(() => {
    document.title = 'Termos de Serviço | Trancoso Resolve';
    const meta = document.querySelector('meta[name="description"]') || 
                 (() => { const m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); return m; })();
    meta.content = 'Termos e Condições de Uso da Plataforma Trancoso Resolve.';
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-4xl font-bold mb-8"
        >Termos de Serviço</motion.h1>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">Identificação do Fornecedor</h2>
          <p>
            A plataforma Trancoso Resolve é operada por <strong>Toca Experience Inova Simples (I.S.)</strong>, inscrita no CNPJ sob o nº <strong>68.662.845/0001-86</strong>, com sede em R. Alameda Bom Jesus, 7, Trancoso, Porto Seguro/BA, CEP 46.098-000, nos termos do art. 6º e 31 do Código de Defesa do Consumidor (Lei nº 8.078/1990).
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">1. Aceitação dos Termos</h2>
          <p>
            Ao acessar e usar a Plataforma Trancoso Resolve, você concorda em estar vinculado por estes Termos de Serviço. Se não concordar com qualquer parte destes termos, você não está autorizado a usar a plataforma.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">2. Descrição do Serviço</h2>
          <p>
            A Trancoso Resolve é uma plataforma digital que conecta clientes com prestadores de serviços da nossa rede em Trancoso, Bahia. Oferecemos serviços nas categorias de limpeza, reparos, jardinagem, culinária e outros serviços especializados.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">3. Registros e Contas</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Você deve ter pelo menos 18 anos para usar a plataforma</li>
            <li>As informações de registro devem ser precisas e atualizadas</li>
            <li>Você é responsável pela confidencialidade de sua senha</li>
            <li>Você concorda em notificar imediatamente sobre atividades não autorizadas</li>
            <li>Contas não podem ser transferidas ou vendidas a terceiros</li>
          </ul>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">4. Pagamentos e Preços</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Oferta única para prestadores: cadastro grátis até 12/01/2027, sem cartão e sem renovação automática</li>
            <li>Depois dessa data, o plano Profissional custa R$ 59,99 por mês somente se o prestador optar por assinar</li>
            <li>Sem comissão sobre serviços: o prestador fica com o valor combinado com o cliente</li>
            <li>Todos os preços são em Real (BRL)</li>
            <li>Pagamento do serviço é direto entre cliente e prestador, combinado antes do serviço, inclusive pelo WhatsApp oficial quando o contato vier por esse canal</li>
            <li>Cancelamentos e devoluções do serviço seguem o acordo direto entre cliente e prestador</li>
            <li>Não há renovação automática do período gratuito</li>
          </ul>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">5. Conduta do Usuário</h2>
          <p>Você concorda em não:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Usar a plataforma para fins ilegais ou prejudiciais</li>
            <li>Compartilhar informações falsas ou enganosas</li>
            <li>Assediar, ameaçar ou discriminar outros usuários</li>
            <li>Violar direitos de propriedade intelectual</li>
            <li>Tentar contornar mecanismos de segurança</li>
          </ul>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">6. Responsabilidades dos Clientes</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Fornecer informações de local e horário precisas</li>
            <li>Estar presente ou disponível no horário agendado</li>
            <li>Verificar perfis e avaliações dos prestadores antes de contratar</li>
            <li>Reportar comportamentos inadequados ao suporte</li>
            <li>Cumprir acordo sobre cancelamentos com aviso prévio</li>
          </ul>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">7. Responsabilidades dos Prestadores</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Executar serviços conforme descrito e acordado</li>
            <li>Manter profissionalismo e cortesia</li>
            <li>Cumprir horários combinados</li>
            <li>Notificar clientes sobre cancelamentos com antecedência</li>
            <li>Respeitar privacidade e segurança do cliente</li>
          </ul>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">8. Verificação e Segurança</h2>
          <p>
            A disponibilidade é confirmada por data antes da proposta. A Trancoso Resolve não garante a honestidade, integridade ou comportamento de nenhum usuário, mas se compromete a investigar comportamentos suspeitos.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">9. Limitação de Responsabilidade</h2>
          <p>
            A plataforma é fornecida "como está". A Trancoso Resolve não é responsável por danos indiretos, incidentais, especiais ou consequentes resultantes do uso da plataforma. Sua responsabilidade máxima não excede o valor pago pelos serviços.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">10. Avaliações e Comentários</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Avaliações devem ser precisas e baseadas em experiência real</li>
            <li>Não são permitidas avaliações falsas ou vingativas</li>
            <li>A Trancoso Resolve pode remover avaliações violadoras</li>
            <li>Usuários aceitam que avaliações são públicas</li>
          </ul>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">11. Propriedade Intelectual</h2>
          <p>
            Todo conteúdo da plataforma (textos, imagens, logotipos) é propriedade da Trancoso Resolve. Você concorda em não reproduzir, distribuir ou usar sem permissão explícita.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">12. Suspensão e Encerramento</h2>
          <p>
            Reservamos o direito de suspender ou encerrar sua conta se você violar estes termos. Encerramento pode resultar na perda de acesso aos serviços. A plataforma não retém valores de serviços pagos diretamente entre cliente e prestador.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">13. Resolução de Disputas</h2>
          <p>
            Cliente e prestador devem tentar resolver divergências diretamente. O suporte pode registrar a ocorrência e orientar os canais de contato, sem prometer mediação, prazo de solução ou resultado. As partes poderão buscar os meios legais aplicáveis.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">14. Modificações dos Termos</h2>
          <p>
            A Trancoso Resolve pode modificar estes termos a qualquer momento. Alterações substanciais serão comunicadas por e-mail. O uso continuado da plataforma constitui aceitação das alterações.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">15. Lei Aplicável</h2>
          <p>
            Estes Termos de Serviço são regidos pelas leis da República Federativa do Brasil, especificamente pelas leis do Estado da Bahia.
          </p>
        </motion.section>

        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }} className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-orange-400">16. Contato</h2>
          <p>
            Para dúvidas sobre estes termos: <strong>suporte@trancosoresolve.com.br</strong>
          </p>
          <p className="text-sm text-muted-foreground mt-4">Última atualização: 16 de dezembro de 2026</p>
        </motion.section>
      </div>
    </div>
  );
}