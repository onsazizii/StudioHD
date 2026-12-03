import "./globals.css";
import Link from "next/link";
import Image from "next/image";
import { getSession } from "@/lib/auth";
import SignOutButton from "./components/SignOutButton";
import ServicesMenu from "./components/ServicesMenu";

export const metadata = {
  title: "StudioHD — Photographie de mariage, de bébé et d’événements",
  description: "Des photos authentiques pour vos mariages, séances bébé et célébrations.",
};

export default async function RootLayout({ children }) {
  const session = await getSession();
  const isAdmin = session?.role === "administrateur";

  return (
    <html lang="fr">
      <body>
        <header className="bar">
          <div className="bar-contact" aria-label="Coordonnées du studio">
            <a href="tel:+21672224120">Appelez le +216 72 224 120</a>
            <a href="https://wa.me/21620470654" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href="https://www.instagram.com/studiohd_nabeul/?hl=fr" target="_blank" rel="noopener noreferrer">Instagram</a>
          </div>
          <div className="bar-main">
            <Link href="/" className="logo" aria-label="Accueil StudioHD">
              <Image
                className="logo-image"
                src="/studiohd-logo.png"
                alt="StudioHD à Nabeul"
                width={800}
                height={800}
                priority
              />
              <span>StudioHD</span>
            </Link>
            <nav aria-label="Navigation principale">
              <ServicesMenu />
              <Link href="/about">À propos</Link>
              <Link href="/#stories">Nos réalisations</Link>
              {isAdmin ? (
                <Link className="nav-book" href="/admin">Administration <span aria-hidden="true">↗</span></Link>
              ) : (
                <Link className="nav-book" href="/reservations">Réserver une séance <span aria-hidden="true">↗</span></Link>
              )}
              {!session && <Link href="/login">Connexion</Link>}
              {session && <SignOutButton />}
            </nav>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <Link href="/" className="footer-brand">StudioHD<span>LA PHOTOGRAPHIE, EN TOUTE INTIMITÉ</span></Link>
          <p>Pour les jours que vous garderez toujours en mémoire.</p>
          {isAdmin
            ? <Link href="/admin">Ouvrir l’administration <span aria-hidden="true">↗</span></Link>
            : <Link href="/reservations">Réserver une séance <span aria-hidden="true">↗</span></Link>}
        </footer>
      </body>
    </html>
  );
}
