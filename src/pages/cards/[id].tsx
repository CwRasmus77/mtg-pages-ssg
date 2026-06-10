import { GetStaticProps, GetStaticPaths } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Head from 'next/head';


export default function CardDetail({ card }: { card: any }) {

  const cardImage = card.image_uris?.normal || card.card_faces?.[0]?.image_uris?.normal;
  const cardText = card.oracle_text || card.card_faces?.[0]?.oracle_text;

  return (
    <div className="min-h-screen bg-gray-900 text-white">

      <div className="p-8 max-w-5xl mx-auto">
        <Link href="/" className="text-fuchsia-400 hover:underline mb-8 inline-block">
          ← Tilbage til startsiden.
        </Link>


                <div className="bg-gray-800 rounded-3xl overflow-hidden shadow-2xl border border-gray-700 flex flex-col md:flex-row">          <div className="md:w-1/2">
            {cardImage ? (
              <Image
                src={cardImage}
                alt={card.name}
                width={488}
                height={680}
                className="rounded-lg shadow-xl"
                priority // Vigtigt for Lighthouse score (LCP)
              />
            ) : (
              <div className="h-full flex items-center justify-center bg-gray-700 p-20 italic">
                Billede ikke tilgængeligt
              </div>
            )}
          </div>
          {/* Info-sektion */}
          <div className="p-8 md:w-1/2 flex flex-col justify-center">
            <h1 className="text-4xl font-bold mb-2 text-fuchsia-400">{card.name}</h1>
            <p className="text-sm text-gray-500 mb-6 uppercase tracking-widest">{card.set_name}</p>

            {cardText && (
              <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700 mb-6">
                <p className="text-gray-300 italic leading-relaxed">"{cardText}"</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-y-6 gap-x-4 text-sm border-t border-gray-700 pt-6">
              <div>
                <p className="text-gray-500 uppercase font-bold text-xs mb-1">Type</p>
                <p>{card.type_line}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase font-bold text-xs mb-1">Rarity</p>
                <p className="capitalize">{card.rarity}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase font-bold text-xs mb-1">Artist</p>
                <p>{card.artist}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase font-bold text-xs mb-1">Set</p>
                <p className="uppercase">{card.set_name}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const res = await fetch('https://api.scryfall.com/cards/search?q=set:mh3', {
    headers: {
      'User-Agent': 'MTG-Demo-App/1.0',
      'Accept': 'application/json'
    }
  });
  const data = await res.json();

  // Vi bygger de første 20 ruter statisk
  const paths = data.data.slice(0, 20).map((card: any) => ({
    params: { id: card.id }
  }));

  // 'blocking' hjælper med at håndtere kort uden for top 20 ved at generere dem on-demand ved første adgang, og derefter cache dem for fremtidige brugere
  return { paths, fallback: 'blocking' };
};

export const getStaticProps: GetStaticProps = async (context) => {
  const id = context.params?.id;

  const res = await fetch(`https://api.scryfall.com/cards/${id}`, {
    headers: {
      'User-Agent': 'MTG-Demo-App/1.0',
      'Accept': 'application/json'
    }
  });

  if (!res.ok) {
    return { notFound: true };
  }

  const card = await res.json();

  return {
    props: {
      card,
    },
    revalidate: 3600, // ISR: Opdater dataen en gang i timen hvis den ændrer sig
  };
}