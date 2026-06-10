import { useState } from 'react'
import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'


// Typescript til at definere mit kort-objekt på de valgte elementer jeg har valgt i min API-respons. 
// Der er muligheder for at inkludere felere som mana_cost, type_line, oracle_text, variant, rarity, set_name, released_at, cost ect.
// API'en tilbyder mange flere felter af infomation om de forskellige kort.
interface MTGcard {
  id: string;
  name: string;
  image_uris?: { normal: string };
  card_faces?: { image_uris?: { normal: string } }[];
}


// HomeProps interfacet laves fordi getStaticProps returnere allCards som en prop til Home komponentet. 
// Hvis jeg ikke havde HomeProps interface ville jeg ikke kunne returnere listen af mine statiske kort some en prop, og dermed ikke kunne vise dem på klienten.
// HomeProps interfacet definerer at Home komponentet modtager en prop kaldet allCards, som er en array af MTGcard objekter.
// Det er en kontrakt som siger "her er hvad Home komponentet skal bruge for at "tegne" sig selv"
// 
interface HomeProps {
  allCards: MTGcard[];
}

export default function Home({ allCards }: HomeProps) {
  const [searchTerm, setSearchTerm] = useState("");

  // filter logic hjælper med at finde kort baseret på søgningen. Så jeg eksludere kort der indeholde ek.s "emp"
  // da jeg testede med "emp" for emperor fandt jeg "deserted temple" fordi det indeholder "emp" på tværs af ordet.
  const filterlogic = (cardName: string, query: string) => {
    const name = cardName.toLowerCase();
    const search = query.toLowerCase();

    if (name.startsWith(search)) return true; 

    const words = name.split(" ");
    return words.some(word => word.startsWith(search));
  }

  const filteredCards = allCards.filter(card =>
    filterlogic(card.name, searchTerm)
  );



  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Head>
        <title>MTG - SSG Demo (Pages Router) </title>
      </Head>

      <div className="p-8">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-fuchsia-400 font-sans tracking-tight">MTG: SSG Demo</h1>
          <p className="text-gray-400 mt-2 italic">Data hentet ved Build Time. Søgning sker på klienten.</p>

          {/* Søgefeltet så brugeren kan søge i de 100 statiske kort fra MH3 */}
          <div className="mt-6 max-w-xl mx-auto">
            <input
              type="text"
              list="suggestions"
              placeholder="Søg i de 100 statiske kort..."
              className="w-full p-4 rounded-lg bg-gray-800 border border-gray-700 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {/* Datalist for søgeforslag til at give forslag løbende som brugen skriver */}
            <datalist id="suggestions">
              {filteredCards.map((card) => (
                <option key={card.id} value={card.name} />
              ))}
            </datalist>
          </div>
        </header>
          {/* Her viser jeg de filtrerede kort i et grid */}
        <main className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredCards.map((card) => {
            const cardImage = card.image_uris?.normal || card.card_faces?.[0]?.image_uris?.normal;

            return (
              <Link href={`/cards/${card.id}`} key={card.id}>
                <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 hover:border-fuchsia-500 transition-all hover:scale-105 cursor-pointer group h-full flex flex-col">
                  {cardImage ? (
                    <Image
                      src={cardImage}
                      alt={card.name}
                      width={488}
                      height={680}
                      className="w-full h-auto"
                    />
                  ) : (
                    // Hvis API'en ikke kunne finde et billede bruger jeg "Billede mangler" placeholder som ville vise en tekst i stedet for et billede, så det ikke bare er et tomt rum.
                    // Det fortæller brugeren at billedet ikke kunne findes så de ved det ikke er en fejl i deres browser.
                    <div className="h-64 flex items-center justify-center bg-gray-700 italic text-gray-500 text-sm">
                      Billede mangler
                    </div>
                  )}
                  {/* Kortets navn */}
                  <div className="p-4 bg-gray-800 flex-grow">
                    <h2 className="text-lg font-semibold truncate group-hover:text-fuchsia-400 transition-colors">
                      {card.name}
                    </h2>
                  </div>
                </div>
              </Link>
            );
          })}
        </main>
      </div>
    </div>
  );
}


// getStaticProps køreer kun på server ved build time, og returnere props til komponenten // funktionen der definerer at det er en SSG og ikke en ssr//
export async function getStaticProps() {
  console.log('Henter data fra Scryfall (buildtime)...');

  // Her opretter jeg min "API-kald" til Scryfall fpr at hente data om de 100 kort. Jeg bruger fetch API'en til at lave et GET request til Scryfall's "endpoint" for at finde de kort jeg har specificeret 
  // i min query (q=set:mh3). Det betyder at jeg henter alle kort fra set'et "Modern Horizons 3". Jeg inkluderer også headers for at identificere min applikation og for at fortælle Scryfall at jeg ønsker data i JSON format.
  const res = await fetch('https://api.scryfall.com/cards/search?q=set:mh3+-is:rebalanced', {
    headers: {
      'User-Agent': 'MTG-Demo-App/1.0',
      'Accept': 'application/json'
    }
  });
  const data = await res.json();

 
  return {
    props: {
      allCards: data.data || [],
    },
  };
}