import ServicoLocalPage from '@/components/servicos/ServicoLocalPage';

export default function JardineiroArraialDajuda() {
  return (
    <ServicoLocalPage
      title="Jardineiro em Arraial d'Ajuda | Paisagismo e Manutenção | Trancoso Resolve"
      metaDescription="Jardineiro em Arraial d'Ajuda, BA. Manutenção de jardins, paisagismo e poda para pousadas, villas e residências. Planos semanais. Orçamento grátis!"
      keywords="jardineiro Arraial d'Ajuda, jardim Arraial d'Ajuda, paisagismo Arraial Ajuda BA, manutenção jardim Arraial d'Ajuda"
      canonicalUrl="https://www.trancosoresolve.com.br/servicos/jardineiro-arraial-dajuda"
      schemaData={{
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: "Jardineiro em Arraial d'Ajuda",
        description: "Jardineiros em Arraial d'Ajuda, BA. Manutenção, paisagismo e poda para pousadas e residências de temporada.",
        serviceType: 'Jardinagem',
        provider: { '@type': 'LocalBusiness', name: 'Trancoso Resolve', url: 'https://www.trancosoresolve.com.br' },
        areaServed: { '@type': 'City', name: "Arraial d'Ajuda, BA" },
        geo: { '@type': 'GeoCoordinates', latitude: -16.5344, longitude: -39.0667 },
        url: 'https://www.trancosoresolve.com.br/servicos/jardineiro-arraial-dajuda',
      }}
      h1="Jardineiro em Arraial d'Ajuda: Manutenção e Paisagismo"
      intro="A vegetação exuberante de Arraial d'Ajuda é um dos charmes do destino, e manter o jardim da sua pousada ou villa impecável exige profissional que conheça as espécies locais e o ritmo de crescimento no clima úmido da Bahia."
      servicesTitle="Serviços de jardineiro em Arraial d'Ajuda"
      services={[
        'Manutenção semanal, quinzenal ou mensal de jardins e áreas verdes',
        'Poda de árvores, arbustos e gramado',
        'Paisagismo com espécies nativas e tropicais',
        'Controle de pragas e doenças em plantas',
        'Adubação e correção de solo',
        'Manutenção de jardins em imóveis de segunda residência',
        'Projeto de jardim para pousadas e villas',
        'Limpeza de áreas externas, decks e caminhos',
      ]}
      howTitle="Jardineiros em Arraial d'Ajuda"
      howText="Em Arraial d'Ajuda, onde o verde faz parte da identidade do destino, um jardim bem cuidado valoriza o imóvel e encanta os hóspedes."
      ctaButton="Contratar jardineiro em Arraial d'Ajuda"
      category="Jardineiro"
      serviceLabel="jardineiros"
      heroEmoji="🌿"
      locationLabel="Arraial d'Ajuda, Bahia"
      seoText={[
        "Arraial d'Ajuda tem uma vegetação rica e diversificada, com espécies nativas da Mata Atlântica, plantas tropicais e jardins cuidadosamente mantidos que contribuem para o charme do destino. Jardineiros com conhecimento das espécies locais sabem quais plantas se adaptam melhor ao solo e ao clima da região.",
        "Um jardineiro regular é um investimento com retorno direto na ocupação.",
        "Proprietários de segunda residência em Arraial d'Ajuda precisam de jardineiro confiável para manter o imóvel apresentável durante os meses de ausência.",
        "A umidade constante e as chuvas de verão em Arraial d'Ajuda favorecem o crescimento acelerado de trepadeiras, gramados e cercas vivas usadas para dar privacidade entre pousadas vizinhas. Sem poda regular, essa vegetação pode invadir caminhos, piscinas e áreas de convivência em poucas semanas, o que torna a manutenção periódica ainda mais importante do que em regiões de clima mais seco.",
        "Muitas pousadas e villas na região da Praia do Mucugê e da Vila de Arraial d'Ajuda apostam em jardins com coqueiros, flores tropicais e áreas de sombra natural para compor espaços de descanso ao ar livre. Jardineiros que já atenderam esse tipo de propriedade sabem equilibrar estética e baixa manutenção, escolhendo espécies resistentes ao sol forte e à maresia, que pedem menos intervenção entre uma visita e outra.",
        "O solo arenoso predominante em boa parte de Arraial d'Ajuda retém menos água e nutrientes do que terras mais argilosas, o que exige adubação mais frequente e escolha cuidadosa de espécies para que o jardim não fique ressecado entre uma manutenção e outra. Jardineiros com experiência nesse tipo de solo sabem recomendar cobertura vegetal e sistemas de irrigação que reduzem o trabalho de manutenção ao longo do ano, sem comprometer a beleza do paisagismo.",
      ]}
    />
  );
}
