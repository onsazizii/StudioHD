import Link from "next/link";

export const metadata = {
  title: "Page introuvable — StudioHD",
};

export default function NotFound() {
  return (
    <main className="page">
      <h1>Page introuvable</h1>
      <p>Cette page n’existe pas ou n’est plus disponible.</p>
      <Link href="/" className="btn">Retour à l’accueil</Link>
    </main>
  );
}
