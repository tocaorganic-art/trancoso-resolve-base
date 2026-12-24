import ServicoLocalPage from '@/components/servicos/ServicoLocalPage';

export default function DJArraialDajuda() {
  return (
    <ServicoLocalPage
      title="DJ em Arraial d'Ajuda | Trancoso Resolve"
      metaDescription="Precisa de DJ em Arraial d'Ajuda? Peça orçamento grátis. Você é DJ? Cadastre-se como prestador: grátis até 12/01/2027, sem comissão."
      keywords="DJ Arraial d'Ajuda, DJ casamento Arraial d'Ajuda, DJ festa Arraial d'Ajuda, som para evento Arraial d'Ajuda"
      canonicalUrl="https://www.trancosoresolve.com.br/servicos/dj-arraial-dajuda"
      schemaData={{
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: "DJ em Arraial d'Ajuda",
        description: "Pedido de orçamento de DJ para casamento, festa e evento em Arraial d'Ajuda. Cliente pede grátis; DJs podem se cadastrar como prestadores.",
        serviceType: 'DJ e som para eventos',
        provider: { '@type': 'Organization', name: 'Trancoso Resolve', url: 'https://www.trancosoresolve.com.br' },
        areaServed: { '@type': 'City', name: "Arraial d'Ajuda, BA" },
        url: 'https://www.trancosoresolve.com.br/servicos/dj-arraial-dajuda',
      }}
      h1="DJ em Arraial d'Ajuda: casamento, festa e evento"
      intro="Arraial d'Ajuda mistura vila charmosa, noite animada na Rua do Mucugê e pousadas boutique com festa o ano todo. Para casamento, aniversário ou evento corporativo, o DJ precisa saber ler um público que vai do turista de verão ao morador de segunda residência."
      servicesTitle="Serviços de DJ e som para eventos em Arraial d'Ajuda"
      services={[
        "DJ para casamento e recepção em pousada ou villa",
        "DJ para aniversário, despedida e festa de grupo",
        "DJ para evento corporativo e confraternização",
        "Som e iluminação para festa na praia ou no jardim",
        "Set de pôr do sol e coquetel",
        "Playlist combinada com o anfitrião antes do evento"
      ]}
      howTitle="Como pedir um DJ em Arraial d'Ajuda"
      howText="Em Arraial d'Ajuda, o horário de som, a vizinhança de pousadas e a chegada pela balsa ou pela estrada de Porto Seguro entram na conta do evento. Descreva data, local e número de convidados, e o pedido fica registrado para a nossa equipe."
      ctaButton="Pedir DJ em Arraial d'Ajuda"
      category="DJ"
      serviceLabel="DJ"
      locationLabel="Arraial d'Ajuda, Bahia"
      seoText={[
        "Arraial d'Ajuda fica do outro lado do Rio Buranhém, a partir de Porto Seguro, e quem organiza festa na vila precisa considerar a balsa ou a estrada no cronograma de montagem e desmontagem.",
        "A vila tem noite movimentada no centro e áreas mais tranquilas nas pousadas e villas afastadas. O tipo de evento muda o set: coquetel ao pôr do sol pede som ambiente, e a pista pede um repertório mais animado depois da meia-noite.",
        "Eventos em jardim ou na praia pedem equipamento protegido de umidade e maresia, além de um plano alternativo para chuva na alta temporada.",
        "Ainda estamos montando a rede de DJs de Arraial d'Ajuda. Se você toca na região e quer receber pedidos de casamento, aniversário e festa de pousada, cadastre-se como prestador."
      ]}
    />
  );
}
