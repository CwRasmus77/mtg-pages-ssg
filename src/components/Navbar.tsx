import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="bg-gray-800 p-4 border-b border-gray-700 flex justify-between items-center">
      <Link href="/" className="text-xl font-bold text-fuchsia-400">MTG_SSG</Link>
      <div className="flex gap-6 text-gray-300">
        <Link href="/" className="bg-fuchsia-600 px-4 py-1 rounded text-white hover:bg-fuchsia-500">Hjem</Link>
        <a href="/random" className="bg-fuchsia-600 px-4 py-1 rounded text-white hover:bg-fuchsia-500">Random Kort</a>
      </div>
    </nav>
  );
}