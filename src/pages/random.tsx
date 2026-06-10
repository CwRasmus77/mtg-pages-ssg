import { useState, useEffect } from 'react'
import Image from 'next/image'


interface MTGcard {
  id: string;
  name: string;
  oracle_text?: string;
  type_line?: string;
  rarity: string;
  set_name: string;
  image_uris?: { normal: string };
  card_faces?: { oracle_text?: string; image_uris?: { normal: string } }[];
}

export default function RandomPage() {
  // State til at gemme det hentede kort og loading status og logikken til mit skeleton loader.
  const [card, setCard] = useState<MTGcard | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRandomCard = async () => {
    setLoading(true);
    // use-agent gør indentificere os for api'et, det gør at vi ikke får en 403 fejl.
    const res = await fetch('https://api.scryfall.com/cards/random', {
      headers: {
        'User-Agent': 'MTG-Demo-App/1.0',
        'Accept': 'application/json'
      }
    });
    const card = await res.json();
    // setCard(data) og setLoading skal være i min fetchRandomCard funktion
    // ellers kan jeg ikke opdatere state når jeg klikker på knappen for at hente et ny kort.
    setCard(card);
    setLoading(false);
  };
  // useEffect bruges til at hente et random kort når siden indlæses.
  // fetchRandomCard bliver lavet ellers ville jeg ikke kunne hente
  // et nyt kort når jeg klikker på knappen, Det er vigtigt fordi det er et SSG projekt
  // men skal bruge SSR funktionalitet for at teste hastigheden af at hente et random kort.
  useEffect(() => {
    fetchRandomCard();
  }, []);

  // logik til at håndtere dobbeltsidede kort
  // 
  const cardImage = card?.image_uris?.normal || card?.card_faces?.[0]?.image_uris?.normal;
  const cardText = card?.oracle_text || card?.card_faces?.[0]?.oracle_text;


  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="p-10 flex flex-col items-center">
        <header className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-fuchsia-400 mb-2">SSG: Random Card</h1>
        </header>
        <div className="max-w-md w-full bg-gray-800 rounded-3xl p-6 border border-gray-700 shadow-2xl flex flex-col items-center text-center">
          {/* Viser indlæser når siden indlæses aka. mit skeleton */}
          {loading ? (
            <div className="animate-pulse bg-gray-800 w-[300px] h-[450px] rounded-xl flex items-center justify-center">
              Indlæser...
            </div>
          ) : (
            // Logik til at håndtere dobbeltsidede kort
            card && (
              <div className="text-center">
                <div className="relative w-full aspect-[3/4] mb-6">
                  {cardImage ? (
                    <Image
                      src={cardImage}
                      alt={card.name}
                      width={400}
                      height={550}
                      className="rounded-lg object-contain shadow-2xl"
                      priority
                    />
                  ) : (
                    <div className="w-full aspect-[3/4] bg-gray-700 rounded-lg flex items-center justify-center mb-6">
                      Billede mangler
                    </div>
                  )}
                </div>
                 {/* Container for card details  */}
                <h2 className="text-3xl font-bold text-white">{card.name}</h2>
                <p className="text-fuchsia-400 font-medium mb-4 uppercase tracking-widest">{card.rarity}</p>
                <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700 mb-6 w-full">
                  <p className="text-gray-400 text-sm italic">"{cardText || 'Ingen beskrivelse tilgængelig'}"</p>
                </div>
                {/* Knappen on click henter et nyt random kort 
                da det er en SSR funktion i en SSG bruges den til SSR testing. */}
                <button
                  onClick={fetchRandomCard}
                  className="w-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg active:scale-95"
                >
                  Generer et nyt random kort
                </button>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}