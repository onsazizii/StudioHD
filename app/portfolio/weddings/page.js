import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB, prisma } from "@/lib/db";
import { COUPLE_SHOOT_GALLERY_ID } from "@/lib/portfolio-gallery";

export const dynamic = "force-dynamic";

export default async function WeddingPortfolio() {
  await connectDB();
  const gallery = await prisma.galerie.findUnique({
    where: { id: COUPLE_SHOOT_GALLERY_ID },
    select: {
      titre: true,
      images: {
        select: { id: true, filename: true, nom: true },
        orderBy: { dateCreation: "desc" },
      },
    },
  });

  if (!gallery) notFound();

  return (
    <main className="portfolio-page">
      <header className="portfolio-page-heading">
        <p className="eyebrow"><span className="eyebrow-mark" /> Une belle histoire à garder</p>
        <h1>{gallery.titre || "Mariages"}<br /><span>portfolio.</span></h1>
        <p>Quelques instants précieux de nos séances de mariage.</p>
        <Link href="/reservations" className="btn">
          Préparer une séance en couple <span aria-hidden="true">↗</span>
        </Link>
      </header>

      {gallery.images.length ? (
        <div className="portfolio-photo-grid" aria-label="Exemples de photos de mariage">
          {gallery.images.map((photo) => (
            <figure className="portfolio-photo" key={photo.id}>
              <img
                src={`/api/portfolio/couple-shoot/${photo.filename}`}
                alt={photo.nom}
                loading="lazy"
              />
            </figure>
          ))}
        </div>
      ) : (
        <p className="portfolio-empty">Cette galerie ne contient pas encore de photos.</p>
      )}
    </main>
  );
}
