// Flags reversíveis de features — nunca remover o código da feature, só
// alternar o booleano aqui para reativar. Ver docs/RELATORIO-MELHORIAS-FLUXOS.md
// seção "Rodada 3" para o histórico e o motivo de cada suspensão.

// Decisão do Tony (17/10/2026): chat IA in-platform (TrIA / Assistentevirtual)
// suspenso para usuários comuns após falha total em produção. Reativar
// trocando para `false` assim que o fix das funções de IA (Rodada 3, Tarefa 1)
// estiver publicado e validado em produção.
export const AI_CHAT_SUSPENDED = true;

// Tony (21/12/2026): nada pago e nada que gere custo na conta dele. Sem cobrança de
// assinatura enquanto o app roda só no Firebase grátis; o plano Profissional segue
// grátis (a oferta pública já diz "grátis até 12/01/2027"). Ligar só com o ok dele.
export const PAGAMENTOS_ATIVOS = false;

// 31/12/2026: o botão "Chamar no WhatsApp" do perfil ficava sempre desligado (o perfil público
// não expõe contato). Escondido até o Tony decidir se o cliente fala direto ou pela equipe.
export const CONTATO_DIRETO_WHATSAPP = false;
