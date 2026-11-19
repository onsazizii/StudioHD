import "./globals.css";
import Link from "next/link";
import Image from "next/image";

export const metadata = {
  title: "StudioHD — Wedding, Baby & Event Photography",
  description: "Thoughtful photography for wedding days, baby shoots, and celebrations.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="bar">
          <Link href="/" className="logo" aria-label="StudioHD home">
            <Image
              className="logo-image"
              src="/studiohd-logo.png"
              alt="Studio Nabeul"
              width={800}
              height={800}
              priority
            />
            <span>StudioHD</span>
          </Link>
          <nav aria-label="Main navigation">
            <Link href="/#sessions">Sessions</Link>
            <Link href="/#stories">Our work</Link>
            <Link className="nav-book" href="/reservations">Book a session <span aria-hidden="true">↗</span></Link>
            <Link href="/admin">Admin</Link>
            <Link href="/login">Sign in</Link>
          </nav>
        </header>
        {children}
        <footer className="site-footer">
          <Link href="/" className="footer-brand">StudioHD<span>PHOTOGRAPHY, MADE PERSONAL</span></Link>
          <p>For the days you&apos;ll always keep.</p>
          <Link href="/reservations">Make a booking <span aria-hidden="true">↗</span></Link>
        </footer>
      </body>
    </html>
  );
}
