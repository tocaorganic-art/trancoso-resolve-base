import { ArrowUpRight } from 'lucide-react';

// Bloco igual nos sites do ecossistema (30/12/2026, o Tony escolheu "bloco em todas"):
// cinco portas, pela necessidade de quem chega. Entra na home; sem botão de WhatsApp (regra do Resolve).
const UTM = 'utm_source=trancosoresolve&utm_medium=site&utm_campaign=tudo-o-que-fazemos';

const PORTAS = [
  { chave: 'agenda', marca: 'Trancoso Agenda', href: `https://agendatrancoso.com.br/agenda?${UTM}` },
  { chave: 'eventos', marca: 'Trancoso Eventos', href: `https://trancosoeventos.com.br/reveillon-trancoso?${UTM}` },
  { chave: 'concierge', marca: 'Toca Concierge', href: `https://tocaconcierge.com.br/?${UTM}` },
  { chave: 'experience', marca: 'Toca Experience', href: `https://tocaexperience.com.br/?${UTM}` },
  { chave: 'resolve', marca: 'Trancoso Resolve', atual: true },
];

export const TEXTOS = {
  pt: {
    titulo: 'Tudo o que a Toca faz', pergunta: 'O que você precisa agora?', aqui: 'Você está aqui',
    precisa: { agenda: 'Ver o que acontece', eventos: 'Festas e Réveillon', concierge: 'Casa, equipe e transfer', experience: 'Som, DJ e casamento', resolve: 'Chamar um profissional' },
  },
  es: {
    titulo: 'Todo lo que hace Toca', pergunta: '¿Qué necesitas ahora?', aqui: 'Estás aquí',
    precisa: { agenda: 'Ver qué pasa', eventos: 'Fiestas y fin de año', concierge: 'Casa, equipo y transfer', experience: 'Sonido, DJ y bodas', resolve: 'Llamar a un profesional' },
  },
  en: {
    titulo: 'Everything Toca does', pergunta: 'What do you need now?', aqui: 'You are here',
    precisa: { agenda: 'See what is on', eventos: 'Parties and New Year', concierge: 'House, staff and transfer', experience: 'Sound, DJ and weddings', resolve: 'Find a local pro' },
  },
  fr: {
    titulo: 'Tout ce que fait Toca', pergunta: 'De quoi avez-vous besoin ?', aqui: 'Vous êtes ici',
    precisa: { agenda: 'Voir ce qui se passe', eventos: 'Fêtes et Nouvel An', concierge: 'Maison, équipe et transfert', experience: 'Sono, DJ et mariages', resolve: 'Appeler un professionnel' },
  },
};

const LINHA = 'flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3 text-left';

export default function BlocoEcossistema({ lang = 'pt' }) {
  const x = TEXTOS[lang] || TEXTOS.pt;
  return (
    <section aria-labelledby="tudo-o-que-fazemos-titulo" className="container mx-auto mt-10 max-w-2xl px-4">
      <h2 id="tudo-o-que-fazemos-titulo" className="text-2xl font-extrabold text-foreground">{x.titulo}</h2>
      <p className="mt-2 text-base text-muted-foreground">{x.pergunta}</p>
      <ul className="mt-5 grid gap-2">
        {PORTAS.map((porta) => {
          const miolo = (
            <span className="min-w-0">
              <span className="block text-base font-bold leading-tight text-foreground">{x.precisa[porta.chave]}</span>
              <span className="block text-sm text-muted-foreground">{porta.marca}</span>
            </span>
          );
          return (
            <li key={porta.chave}>
              {porta.atual ? (
                <div aria-current="page" className={`${LINHA} border-2 border-orange-500`}>
                  {miolo}
                  <span className="shrink-0 text-xs font-bold text-foreground">{x.aqui}</span>
                </div>
              ) : (
                <a href={porta.href} className={`${LINHA} border-border transition-colors hover:border-orange-500`}>
                  {miolo}
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-foreground" aria-hidden="true" />
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
