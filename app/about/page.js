import Link from "next/link";

export const metadata = {
  title: "À propos de StudioHD",
  description: "Découvrez StudioHD, un studio photo à Nabeul, en Tunisie.",
};

export default function AboutPage() {
  return (
    <main className="portfolio-page about-page">
      <header className="portfolio-page-heading">
        <p className="eyebrow"><span className="eyebrow-mark" /> StudioHD · Nabeul, Tunisie</p>
        <h1>La photographie,<br /><span>à votre image.</span></h1>
        <p>
          Depuis Nabeul, en Tunisie, StudioHD photographie les mariages, les bébés
          et les événements. Nous vous accompagnons dans la préparation de votre
          séance, la réservation d’un créneau et l’accès à votre galerie privée.
        </p>
        <Link href="/reservations" className="btn">
          Préparer votre séance <span aria-hidden="true">↗</span>
        </Link>
      </header>
    </main>
  );
}
