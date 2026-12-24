import ServicoLocalPage from '@/components/servicos/ServicoLocalPage';

export default function DiaristaCaraiva() {
  return (
    <ServicoLocalPage
      title="Diarista em Caraíva | Limpeza | Trancoso Resolve"
      metaDescription="Encontre diarista em Caraíva, BA. Solicite agora pela Trancoso Resolve."
      keywords="diarista Caraíva, diarista Caraíva Bahia, profissional Caraíva BA, serviços Caraíva, limpeza Caraíva"
      canonicalUrl="https://www.trancosoresolve.com.br/servicos/diarista-caraiva"
      schemaData={{
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Trancoso Resolve: Diarista Caraíva",
        "description": "Diaristas em Caraíva, BA. Limpeza para pousadas, villas e residências.",
        "provider": { "@type": "LocalBusiness", "name": "Trancoso Resolve", "url": "https://www.trancosoresolve.com.br" },
        "areaServed": { "@type": "City", "name": "Caraíva, BA" },
        "geo": { "@type": "GeoCoordinates", "latitude": -16.7397, "longitude": -39.1731 }
      }}
      h1="Diarista em Caraíva"
      intro="Caraíva é um dos destinos mais preservados da Costa do Descobrimento, e manter sua pousada, villa ou residência impecável nesse paraíso exige uma diarista de confiança."
      servicesTitle="Serviços de diarista em Caraíva"
      services={[
        'Limpeza residencial completa para villas, bangalôs e pousadas',
        'Limpeza pós-hospedagem e manutenção para imóveis de aluguel por temporada',
        'Organização de enxoval, roupas de cama e toalhas',
        'Cuidado com madeira, palha e materiais naturais típicos das construções locais',
        'Limpeza pós-evento e preparação para chegada de hóspedes',
        'Plano de manutenção periódica para imóveis desocupados',
      ]}
      howTitle="Por que contratar diarista em Caraíva pela Trancoso Resolve?"
      howText="Caraíva é isolada e especial, e isso exige profissionais que conhecem o local. Você combina diretamente horários, frequência e valores, sem intermediários."
      ctaButton="Contratar diarista em Caraíva"
      category="Limpeza"
      heroEmoji="🧹"
      locationLabel="Caraíva, Bahia"
      seoText={[
        "Caraíva é um vilarejo sem asfalto e sem carros, acessível apenas de barco pelo Rio Caraíva, o que torna a logística de qualquer serviço mais complexa do que no restante da Costa do Descobrimento. Diaristas que atendem Caraíva precisam conhecer essa realidade: como se deslocar, quais materiais de limpeza funcionam melhor nas construções de madeira e palha da região, e como manter a qualidade mesmo com recursos mais limitados.",
        "As pousadas e villas de Caraíva têm um charme rústico e sustentável que diferencia o destino de Trancoso e Porto Seguro. Quem atende nessas propriedades sabe que o cuidado deve respeitar os materiais naturais, madeira tratada, tijolos aparentes, telhas de barro, sem produtos químicos agressivos.",
        "A rotina de limpeza em Caraíva também lida com desafios que não existem em cidades maiores: a areia fina se espalha por todos os ambientes com o vento, a umidade do rio favorece o surgimento de mofo em móveis de madeira, e a distância dos grandes centros torna reposição de produtos de limpeza algo que precisa ser planejado com antecedência. Diaristas experientes na vila já têm essa rotina incorporada e sabem adaptar a frequência de limpeza conforme a estação do ano.",
        "Muitos proprietários de pousadas em Caraíva vivem fora da vila boa parte do ano e dependem inteiramente da diarista para manter o imóvel pronto para receber hóspedes a qualquer momento.",
      ]}
    />
  );
}