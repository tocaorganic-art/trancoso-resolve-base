import React from 'react';
import { Link } from 'react-router-dom';

// Resumo de tudo o que o ecossistema Toca oferece (26/12/2026, pedido do Tony).
// Sem botão de WhatsApp (regra do Resolve), sem preço nem avaliação: só links para os sites.
const EVENTOS = 'https://trancosoeventos.com.br/reveillon-trancoso?utm_source=trancosoresolve&utm_medium=site&utm_campaign=tudo-o-que-fazemos';

const LINKS = {
  ingressos: EVENTOS,
  casa: EVENTOS,
  festa: EVENTOS,
  transfer: EVENTOS,
  som: 'https://tocaexperience.com.br/LocacaoSom',
  eventos: 'https://tocaexperience.com.br/Eventos',
  agenda: 'https://agendatrancoso.com.br/agenda',
  concierge: '/Concierge',
};

export const TEXTOS = {
  pt: {
    titulo: 'Tudo o que a Toca faz',
    intro: 'Além dos profissionais da casa, o mesmo ecossistema cuida da sua temporada em Trancoso.',
    ofertas: {
      ingressos: ['Réveillon Ayumar', 'Quatro noites no Fly Club. Vendas oficiais Ayumar, cupom TOCAEXPERIENCE.'],
      casa: ['Casa em Trancoso', 'Casa para a sua temporada e para a virada, sob consulta.'],
      festa: ['Festa em casa', 'Garçom, barman, chef, copa, som e DJ.'],
      transfer: ['Transfer', 'Do aeroporto de Porto Seguro até a sua casa.'],
      som: ['Som, DJ e banda', 'Aluguel de som, CDJ e iluminação, com montagem.'],
      eventos: ['Casamentos e empresas', 'Produção de casamento e de evento corporativo.'],
      agenda: ['Agenda de Trancoso e Caraíva', 'O que rola hoje e no fim de semana.'],
      concierge: ['Concierge', 'Villas, chef privado, equipe de casa e eventos privados.'],
    },
  },
  es: {
    titulo: 'Todo lo que hace Toca',
    intro: 'Además de los profesionales para la casa, el mismo ecosistema cuida tu temporada en Trancoso.',
    ofertas: {
      ingressos: ['Réveillon Ayumar', 'Cuatro noches en Fly Club. Ventas oficiales Ayumar, cupón TOCAEXPERIENCE.'],
      casa: ['Casa en Trancoso', 'Casa para tu temporada y el fin de año, a consultar.'],
      festa: ['Fiesta en casa', 'Camareros, barman, chef, ayudante de cocina, sonido y DJ.'],
      transfer: ['Transfer', 'Del aeropuerto de Porto Seguro hasta tu casa.'],
      som: ['Sonido, DJ y banda', 'Alquiler de sonido, CDJ e iluminación, con montaje.'],
      eventos: ['Bodas y empresas', 'Producción de bodas y de eventos corporativos.'],
      agenda: ['Agenda de Trancoso y Caraíva', 'Qué pasa hoy y el fin de semana.'],
      concierge: ['Concierge', 'Villas, chef privado, personal de casa y eventos privados.'],
    },
  },
  en: {
    titulo: 'Everything Toca does',
    intro: 'Beyond local pros for your house, the same group takes care of your season in Trancoso.',
    ofertas: {
      ingressos: ['Ayumar New Year', 'Four nights at Fly Club. Official Ayumar sales, code TOCAEXPERIENCE.'],
      casa: ['A house in Trancoso', 'A house for your season and for New Year, on request.'],
      festa: ['Party at your house', 'Waiters, bartender, chef, kitchen help, sound and DJ.'],
      transfer: ['Transfer', 'From Porto Seguro airport to your door.'],
      som: ['Sound, DJ and band', 'Sound, CDJ and lighting rental, set up for you.'],
      eventos: ['Weddings and companies', 'Wedding and corporate event production.'],
      agenda: ['Trancoso and Caraíva agenda', 'What is on today and this weekend.'],
      concierge: ['Concierge', 'Villas, private chef, house staff and private events.'],
    },
  },
  fr: {
    titulo: 'Tout ce que fait Toca',
    intro: 'En plus des professionnels pour la maison, le même groupe s’occupe de votre saison à Trancoso.',
    ofertas: {
      ingressos: ['Réveillon Ayumar', 'Quatre soirées au Fly Club. Vente officielle Ayumar, code TOCAEXPERIENCE.'],
      casa: ['Une maison à Trancoso', 'Une maison pour la saison et le réveillon, sur demande.'],
      festa: ['Fête à la maison', 'Serveurs, barman, chef, aide de cuisine, sono et DJ.'],
      transfer: ['Transfert', 'De l’aéroport de Porto Seguro jusqu’à votre porte.'],
      som: ['Sono, DJ et groupe', 'Location de sono, CDJ et éclairage, avec installation.'],
      eventos: ['Mariages et entreprises', 'Organisation de mariages et d’événements d’entreprise.'],
      agenda: ['Agenda de Trancoso et Caraíva', 'Ce qui se passe aujourd’hui et ce week-end.'],
      concierge: ['Conciergerie', 'Villas, chef privé, personnel de maison et événements privés.'],
    },
  },
};

export default function TudoQueFazemos({ lang = 'pt' }) {
  const x = TEXTOS[lang] || TEXTOS.pt;
  const classe = 'flex h-full min-h-[48px] flex-col rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-orange-500';
  return (
    <section aria-labelledby="tudo-o-que-fazemos-titulo" className="container mx-auto mt-10 px-4">
      <h2 id="tudo-o-que-fazemos-titulo" className="text-2xl font-extrabold text-foreground">{x.titulo}</h2>
      <p className="mt-2 max-w-2xl text-base text-muted-foreground">{x.intro}</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(LINKS).map(([chave, destino]) => {
          const [nome, texto] = x.ofertas[chave];
          const conteudo = (
            <>
              <span className="text-base font-bold text-foreground">{nome}</span>
              <span className="mt-1 text-sm text-muted-foreground">{texto}</span>
            </>
          );
          return (
            <li key={chave}>
              {destino.startsWith('/') ? (
                <Link to={destino} className={classe}>{conteudo}</Link>
              ) : (
                <a href={destino} className={classe}>{conteudo}</a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
