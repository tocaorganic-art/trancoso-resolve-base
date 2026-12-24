import ServicoLocalPage from '@/components/servicos/ServicoLocalPage';

export default function DJTrancoso() {
  return (
    <ServicoLocalPage
      title="DJ para Casamento e Eventos em Trancoso | Som Profissional | Trancoso Resolve"
      metaDescription="DJ profissional em Trancoso para casamento, Réveillon, aniversário e festas corporativas. Som de qualidade e playlist personalizada. Orçamento grátis!"
      keywords="DJ Trancoso, DJ casamento Trancoso, DJ eventos Trancoso, som para evento Trancoso, DJ Bahia, DJ Réveillon Trancoso"
      canonicalUrl="https://www.trancosoresolve.com.br/servicos/dj-trancoso"
      schemaData={{
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'DJ para Eventos em Trancoso',
        description: 'DJ profissional para casamentos, Réveillon e festas em Trancoso, BA. Equipamento de ponta, playlist personalizada, suporte técnico completo.',
        serviceType: 'DJ e Som para Eventos',
        provider: { '@type': 'LocalBusiness', name: 'Trancoso Resolve', url: 'https://www.trancosoresolve.com.br' },
        areaServed: [
          { '@type': 'City', name: 'Trancoso, BA' },
          { '@type': 'City', name: 'Arraial d\'Ajuda, BA' },
          { '@type': 'City', name: 'Porto Seguro, BA' },
        ],
        url: 'https://www.trancosoresolve.com.br/servicos/dj-trancoso',
      }}
      h1="DJ Profissional para Eventos em Trancoso"
      intro="Trancoso tem uma das viradas de ano e temporadas de casamento mais disputadas do Brasil, e o DJ certo faz toda a diferença."
      servicesTitle="Serviços de DJ e som para eventos em Trancoso"
      services={[
        'DJ para casamento, cerimônia, coquetel e festa de recepção',
        'DJ para Réveillon e festas de virada de ano em Trancoso',
        'DJ para aniversário, festa corporativa e confraternização',
        'Som e iluminação para eventos em espaços abertos e villas',
        'Playlist personalizada de acordo com o perfil dos convidados',
        'Locação de equipamento profissional: caixas, mesa, subwoofer e iluminação',
        'DJ para cerimônia de casamento no Quadrado histórico de Trancoso',
        'Suporte técnico completo durante o evento',
      ]}
      howTitle="Por que contratar DJ pela Trancoso Resolve?"
      howText="Trancoso é um destino com particularidades: eventos no Quadrado têm restrições de som, villas afastadas precisam de gerador, e a programação da alta temporada exige profissionais com agenda confiável."
      ctaButton="Contratar DJ em Trancoso"
      category="DJ"
      serviceLabel="DJ"
      heroEmoji="🎧"
      locationLabel="Trancoso, Bahia"
      seoText={[
        'Trancoso concentra alguns dos casamentos e festas privadas mais sofisticados da Bahia. A combinação de beleza natural, gastronomia e infraestrutura de pousadas boutique atrai celebrações de alto padrão ao longo de todo o ano, especialmente no Réveillon, quando o Quadrado histórico recebe festas memoráveis.',
        'Contratar um DJ local com experiência em Trancoso é importante porque os eventos no Quadrado e em villas da região têm regras específicas de horário e volume de som. Profissionais que já atuaram na região conhecem essas particularidades e evitam problemas durante a festa.',
        'Orçamento grátis, perfis cadastrados e avaliações de clientes de outros clientes.',
        'Eventos à beira-mar ou em terrenos afastados do centro de Trancoso costumam exigir planejamento extra de energia. Muitas villas e sítios na região de Rio Verde e Pitinga dependem de gerador próprio durante a alta temporada, quando a rede elétrica pode oscilar com o aumento do consumo turístico. DJs com experiência local já chegam preparados com solução de energia reserva e equipamento resistente à maresia, importante para quem toca perto da praia.',
        'O repertório ideal para uma festa em Trancoso costuma misturar sucessos internacionais com ritmos brasileiros que combinam com o clima descontraído da Bahia, como axé, forró e MPB, intercalados conforme o momento da celebração. DJs que já tocaram na região sabem ler o público e ajustar a trilha sonora entre o coquetel ao pôr do sol e a pista de dança mais animada à noite, sem depender de um roteiro fechado e respeitando os horários combinados com pousadas e vizinhança.',
        'Cerimônias ao ar livre em Trancoso, seja na praia ou em jardins de villas, exigem equipamento de som adaptado ao vento e à umidade, além de um plano alternativo para dias de chuva repentina, comum na temporada de verão. DJs experientes na região já chegam com essa logística resolvida, incluindo cobertura para os equipamentos e opção de realocar a festa para uma área coberta sem perder tempo de preparação.',
      ]}
    />
  );
}
