import ServicoLocalPage from '@/components/servicos/ServicoLocalPage';

export default function DJCaraiva() {
  return (
    <ServicoLocalPage
      title="DJ em Caraíva | Trancoso Resolve"
      metaDescription="Precisa de DJ em Caraíva? Peça orçamento grátis. Você é DJ? Cadastre-se como prestador: grátis até 12/01/2027, sem comissão."
      keywords="DJ Caraíva, DJ casamento Caraíva, DJ festa Caraíva, som para evento Caraíva"
      canonicalUrl="https://www.trancosoresolve.com.br/servicos/dj-caraiva"
      schemaData={{
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'DJ em Caraíva',
        description: 'Pedido de orçamento de DJ para casamento, festa e evento em Caraíva. Cliente pede grátis; DJs podem se cadastrar como prestadores.',
        serviceType: 'DJ e som para eventos',
        provider: { '@type': 'Organization', name: 'Trancoso Resolve', url: 'https://www.trancosoresolve.com.br' },
        areaServed: { '@type': 'City', name: 'Caraíva, BA' },
        url: 'https://www.trancosoresolve.com.br/servicos/dj-caraiva',
      }}
      h1="DJ em Caraíva: casamento, festa e evento"
      intro="Festa em Caraíva tem pé na areia, vila sem carro e som que precisa caber no clima de lá. Casamento na beira do rio, aniversário em pousada, confraternização de grupo: o DJ certo entende que o equipamento chega de barco e que a estrutura é mais simples do que na cidade."
      servicesTitle="Serviços de DJ e som para eventos em Caraíva"
      services={[
        "DJ para casamento e cerimônia com pé na areia",
        "DJ para aniversário e festa em pousada ou villa",
        "Som para confraternização de grupo e hospedagem fechada",
        "Set para pôr do sol e coquetel ao ar livre",
        "Equipamento leve, pensado para chegar por barco e trilha de areia",
        "Plano B para energia: gerador ou solução solar combinados antes"
      ]}
      howTitle="Como pedir um DJ em Caraíva"
      howText="Em Caraíva, o transporte do equipamento, a energia e o horário de som combinados com pousadas e vizinhança fazem parte do orçamento. Descreva o evento, a data e o local, e o pedido fica registrado para a nossa equipe."
      ctaButton="Pedir DJ em Caraíva"
      category="DJ"
      serviceLabel="DJ"
      locationLabel="Caraíva, Bahia"
      seoText={[
        "Caraíva é uma vila sem asfalto e sem carros, com acesso por barco pelo Rio Caraíva. Isso muda a logística de qualquer festa: caixas, mesa e cabos precisam ser transportados com cuidado, e a montagem costuma ser mais enxuta do que em um salão tradicional.",
        "A energia também pede atenção. Muitas pousadas e casas da vila usam gerador ou energia solar, e o DJ precisa saber quanta potência o espaço aguenta antes de definir caixas e iluminação.",
        "O clima da vila combina com set de forró, MPB, reggae e música eletrônica leve, do pôr do sol à madrugada, sempre respeitando o horário combinado com a pousada e os vizinhos.",
        "Ainda estamos montando a rede de DJs de Caraíva. Se você toca na região e quer receber pedidos de casamento, aniversário e festa de pousada, cadastre-se como prestador."
      ]}
    />
  );
}
