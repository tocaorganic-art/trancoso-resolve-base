import ServicoLocalPage from '@/components/servicos/ServicoLocalPage';

export default function JardineiroTrancoso() {
  return (
    <ServicoLocalPage
      title="Jardineiro em Trancoso, BA | Jardins e Paisagismo para Villas | Trancoso Resolve"
      metaDescription="Contrate jardineiro da nossa rede em Trancoso, Bahia. Manutenção de jardins, poda e paisagismo para villas e residências de alto padrão. Orçamento grátis."
      keywords="jardineiro Trancoso, jardineiro Trancoso Bahia, profissional Trancoso BA, serviços Trancoso, paisagismo Trancoso"
      canonicalUrl="https://www.trancosoresolve.com.br/servicos/jardineiro-trancoso"
      schemaData={{
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Trancoso Resolve: Jardineiro Trancoso",
        "description": "Jardineiros da nossa rede em Trancoso, BA. Manutenção e paisagismo para villas e residências de alto padrão.",
        "provider": { "@type": "LocalBusiness", "name": "Trancoso Resolve", "url": "https://www.trancosoresolve.com.br" },
        "areaServed": { "@type": "City", "name": "Trancoso, BA" },
        "geo": { "@type": "GeoCoordinates", "latitude": -16.5897, "longitude": -39.0828 }
      }}
      h1="Jardineiro em Trancoso: Manutenção de Jardins e Paisagismo para Villas"
      intro="Os jardins de Trancoso são parte essencial da identidade das propriedades locais, com vegetação exuberante, espécies nativas da Mata Atlântica e paisagismo que integra o espaço interno ao ambiente natural. Manter esse equilíbrio exige um jardineiro que conheça o clima, o solo e as espécies da região. Na Trancoso Resolve você encontra jardineiros da nossa rede com experiência em propriedades de alto padrão."
      servicesTitle="Serviços de jardinagem em Trancoso"
      services={[
        'Manutenção periódica de jardins em villas, pousadas e residências',
        'Poda técnica de árvores, arbustos e espécies nativas',
        'Paisagismo e replantio com espécies adequadas ao clima local',
        'Implantação e manutenção de gramados e forrações',
        'Cuidado com jardins de imóveis desocupados e casas de temporada',
        'Manejo de hortas orgânicas e canteiros de ervas aromáticas',
        'Controle fitossanitário: pragas, fungos e doenças em plantas',
        'Irrigação e sistema de aspersão para grandes jardins',
      ]}
      howTitle="Por que contratar um jardineiro pela Trancoso Resolve?"
      howText="O micro-clima de Trancoso, com alta pluviosidade no verão, sol intenso no inverno e proximidade com o mar, exige conhecimento específico sobre quais espécies prosperam e como manejar cada uma delas. Os jardineiros da plataforma são da nossa rede, têm histórico de trabalhos em propriedades da região e avaliações publicadas por proprietários de villas e pousadas reais."
      cta="Descreva seu jardim e receba contato de jardineiros da nossa rede com experiência em propriedades de alto padrão em Trancoso."
      ctaButton="Contratar jardineiro em Trancoso"
      category="Jardinagem"
      heroEmoji="🌿"
      locationLabel="Trancoso, Bahia"
      seoText={[
        "Trancoso é cercada por remanescentes de Mata Atlântica e vegetação de restinga, criando um cenário natural que muitas villas e pousadas buscam integrar ao paisagismo. Jardineiros com experiência local sabem trabalhar com espécies nativas, respeitando o equilíbrio entre a vegetação espontânea e o projeto paisagístico planejado.",
        "O clima de Trancoso alterna entre alta pluviosidade no verão e sol intenso no inverno, exigindo manejo diferenciado conforme a estação, desde o controle de crescimento acelerado até a irrigação em períodos de seca. Os jardineiros da plataforma conhecem esse ritmo e ajustam a frequência de manutenção conforme a necessidade real de cada jardim.",
        "Para proprietários que moram fora de Trancoso e visitam a propriedade apenas em temporadas específicas, o serviço de manutenção periódica evita que o jardim fique descuidado por meses. A Trancoso Resolve conecta você a jardineiros da nossa rede, com relatório fotográfico e comunicação direta pelo WhatsApp.",
        "O solo arenoso predominante em grande parte de Trancoso retém pouca água e nutrientes, o que exige adubação mais frequente e escolha cuidadosa de espécies para evitar gastos excessivos com reposição de plantas. Jardineiros experientes na região costumam recomendar compostagem orgânica e cobertura morta para melhorar a retenção de umidade entre uma visita e outra, especialmente em jardins expostos ao sol forte da tarde.",
        "Pousadas e villas que usam o jardim como cenário para fotos, casamentos e eventos privados precisam de manutenção programada com antecedência, garantindo que gramados, canteiros e árvores estejam na melhor aparência na data combinada. A Trancoso Resolve permite agendar visitas extras de preparação para esses momentos, além da manutenção de rotina contratada ao longo do ano.",
        "Árvores de grande porte próximas a telhados, piscinas e muros exigem poda técnica periódica para evitar queda de galhos durante temporais de verão, comuns na região. Jardineiros experientes em Trancoso avaliam o risco de cada árvore e recomendam a frequência ideal de poda conforme a espécie e a proximidade com a construção.",
      ]}
    />
  );
}