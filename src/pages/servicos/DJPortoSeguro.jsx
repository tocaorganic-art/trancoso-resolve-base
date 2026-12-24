import ServicoLocalPage from '@/components/servicos/ServicoLocalPage';

export default function DJPortoSeguro() {
  return (
    <ServicoLocalPage
      title="DJ em Porto Seguro | Trancoso Resolve"
      metaDescription="Precisa de DJ em Porto Seguro? Peça orçamento grátis. Você é DJ? Cadastre-se como prestador: grátis até 12/01/2027, sem comissão."
      keywords="DJ Porto Seguro, DJ casamento Porto Seguro, DJ festa Porto Seguro, som para evento Porto Seguro"
      canonicalUrl="https://www.trancosoresolve.com.br/servicos/dj-porto-seguro"
      schemaData={{
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'DJ em Porto Seguro',
        description: 'Pedido de orçamento de DJ para casamento, festa e evento em Porto Seguro. Cliente pede grátis; DJs podem se cadastrar como prestadores.',
        serviceType: 'DJ e som para eventos',
        provider: { '@type': 'Organization', name: 'Trancoso Resolve', url: 'https://www.trancosoresolve.com.br' },
        areaServed: { '@type': 'City', name: 'Porto Seguro, BA' },
        url: 'https://www.trancosoresolve.com.br/servicos/dj-porto-seguro',
      }}
      h1="DJ em Porto Seguro: casamento, festa e evento"
      intro="Porto Seguro é o maior polo de eventos do sul da Bahia: hotéis, resorts, barracas de praia, espaços de festa e condomínios. O DJ ideal combina estrutura para eventos grandes com repertório que agrade turista, morador e empresa."
      servicesTitle="Serviços de DJ e som para eventos em Porto Seguro"
      services={[
        "DJ para casamento, cerimônia e recepção",
        "DJ para formatura, aniversário e festa de 15 anos",
        "DJ para evento corporativo, convenção e confraternização",
        "Som e iluminação para barracas, hotéis e espaços de festa",
        "Set de axé, pagode, sertanejo, funk e música eletrônica sob medida",
        "Estrutura de som para eventos maiores, combinada no orçamento"
      ]}
      howTitle="Como pedir um DJ em Porto Seguro"
      howText="Em Porto Seguro, o tamanho do evento define a estrutura: de uma festa íntima em casa a um evento de hotel com muitos convidados. Descreva data, local e número de convidados, e o pedido fica registrado para a nossa equipe."
      ctaButton="Pedir DJ em Porto Seguro"
      category="DJ"
      serviceLabel="DJ"
      locationLabel="Porto Seguro, Bahia"
      seoText={[
        "Porto Seguro recebe congressos, formaturas, casamentos e festas de temporada o ano inteiro. Isso exige DJs acostumados a trabalhar com cronograma de cerimonial, passagem de som e horários rígidos de hotéis e espaços de eventos.",
        "A cidade tem tradição de axé e pagode, e a mistura com sertanejo, funk e pop internacional costuma definir a pista. Um bom DJ combina o repertório com o perfil dos convidados em vez de seguir um roteiro fechado.",
        "Eventos na orla pedem equipamento protegido de vento e maresia e, em alguns casos, autorização e horário combinados com o local.",
        "Ainda estamos montando a rede de DJs de Porto Seguro. Se você toca na região e quer receber pedidos de casamento, formatura e evento corporativo, cadastre-se como prestador."
      ]}
    />
  );
}
