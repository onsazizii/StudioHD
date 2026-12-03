import Link from "next/link";

const stories = [
  {
    number: "01",
    title: "Mariages",
    description: "Les grandes émotions, les larmes de joie et tous ces petits instants.",
    image: "portfolio-wedding",
    imageDescription: "Un jeune couple de mariés se promène au bord de la mer",
    href: "/portfolio/weddings",
  },
  {
    number: "02",
    title: "Séances bébé",
    description: "Des portraits doux et naturels pour accueillir le nouveau chapitre de votre famille.",
    image: "portfolio-baby",
    imageDescription: "Un bébé photographié dans une douce lumière naturelle",
    href: "/portfolio/baby-shoot",
  },
  {
    number: "03",
    title: "Événements",
    description: "Les personnes, les détails et l’énergie qui rendent chaque fête unique.",
    image: "portfolio-event",
    imageDescription: "Une fête chaleureuse entourée de ses invités",
  },
];

const studioHighlights = [
  {
    number: "01",
    title: "Une séance à votre image",
    description: "Choisissez un service ou décrivez-nous la séance que vous imaginez.",
  },
  {
    number: "02",
    title: "Tout prévoir simplement",
    description: "Découvrez les options, choisissez une date et un horaire, puis obtenez une estimation avant d’envoyer votre demande.",
  },
  {
    number: "03",
    title: "Vos photos au même endroit",
    description: "Connectez-vous pour retrouver les galeries privées que StudioHD partage après votre séance.",
  },
];

const bookingSteps = [
  {
    number: "01",
    title: "Choisissez votre séance",
    description: "Commencez par un service ou créez une formule personnalisée.",
  },
  {
    number: "02",
    title: "Personnalisez-la",
    description: "Indiquez vos envies et les détails qui nous aideront à préparer la séance.",
  },
  {
    number: "03",
    title: "Choisissez une date et une heure",
    description: "Sélectionnez une date disponible et l’horaire qui vous convient.",
  },
  {
    number: "04",
    title: "Envoyez votre demande",
    description: "Calculez une estimation puis envoyez votre demande. Le studio vous confirmera les derniers détails.",
  },
];

const questions = [
  {
    question: "Quels types de séances puis-je réserver ?",
    answer: "StudioHD propose des séances photo de mariage, de bébé et d’événement.",
  },
  {
    question: "Comment demander une séance ?",
    answer: "Connectez-vous à votre compte client, choisissez un service ou créez une formule personnalisée, puis sélectionnez une date et une heure disponibles.",
  },
  {
    question: "Puis-je personnaliser ma séance ?",
    answer: "Oui. Décrivez vos envies dans une demande personnalisée afin que le studio puisse préparer votre séance.",
  },
  {
    question: "Puis-je connaître le prix à l’avance ?",
    answer: "La page de réservation calcule une estimation à partir du service et des options choisis avant l’envoi de votre demande.",
  },
  {
    question: "Où retrouver mes photos ?",
    answer: "Lorsque StudioHD partage une galerie privée avec vous, connectez-vous et retrouvez-la sur la page de réservation.",
  },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-mark" /> La photo de vos plus beaux jours</p>
          <h1>Les instants<br />que vous <span>garderez toujours.</span></h1>
          <p className="hero-description">
            Des papillons du jour de votre mariage aux premiers instants avec votre bébé,
            nous créons des photos sincères et lumineuses, à votre image.
          </p>
          <div className="hero-actions">
            <Link href="/reservations" className="btn">
              Préparez votre séance <span aria-hidden="true">↗</span>
            </Link>
            <a href="#stories" className="text-link">Découvrir nos histoires <span aria-hidden="true">↓</span></a>
          </div>
          <p className="hero-caption">MARIAGES <span>·</span> PETITS BONHEURS <span>·</span> GRANDS JOURS</p>
        </div>

        <div className="hero-art hero-photo" role="img" aria-label="Un jeune couple de mariés se promène sur la plage">
          <span className="hero-photo-label">VOTRE HISTOIRE, TELLE QUE VOUS L’AVEZ VÉCUE</span>
          <span className="hero-photo-index">STUDIOHD · N° 01</span>
        </div>
      </section>

      <section className="stories-section" id="stories">
        <div className="stories-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-mark" /> Quelques instants choisis</p>
            <h2>Chaque chapitre<br />a sa <span>magie.</span></h2>
          </div>
          <p>Les grandes célébrations, les nouveaux départs et tous ces petits détails à garder en mémoire.</p>
        </div>
        <div className="portfolio-grid" aria-label="Portfolio photo">
          {stories.map((story) => (
            <article className="portfolio-card" key={story.number}>
              {story.href ? (
                <Link
                  className={`portfolio-image ${story.image}`}
                  href={story.href}
                  aria-label={`Voir les photos : ${story.title}`}
                />
              ) : (
                <div
                  className={`portfolio-image ${story.image}`}
                  role="img"
                  aria-label={story.imageDescription}
                />
              )}
              <div className="portfolio-caption">
                <span className="service-number">{story.number}</span>
                <h3>{story.href ? <Link href={story.href}>{story.title}</Link> : story.title}</h3>
                <p>{story.description}</p>
                <Link href="/reservations" aria-label={`Réserver une séance ${story.title.toLowerCase()}`}>
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="why-studio-section">
        <div className="why-studio-heading">
          <p className="eyebrow"><span className="eyebrow-mark" /> Une attention à chaque étape</p>
          <h2>De belles photos.<br /><span>Une belle expérience.</span></h2>
          <p>Chaque étape de votre réservation est pensée pour être simple, claire et personnelle.</p>
        </div>
        <div className="studio-highlights">
          {studioHighlights.map((highlight) => (
            <article className="studio-highlight" key={highlight.number}>
              <span>{highlight.number}</span>
              <div>
                <h3>{highlight.title}</h3>
                <p>{highlight.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="process-section" aria-labelledby="process-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-mark" /> Du premier clic au jour de la séance</p>
            <h2 id="process-title">Comment ça<br /><span>marche.</span></h2>
          </div>
          <p className="section-intro">Quelques étapes simples pour organiser votre séance.</p>
        </div>
        <ol className="process-grid">
          {bookingSteps.map((step) => (
            <li className="process-card" key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="faq-section" aria-labelledby="faq-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-mark" /> Quelques informations utiles</p>
            <h2 id="faq-title">Bon à<br /><span>savoir.</span></h2>
          </div>
          <p className="section-intro">Quelques réponses pour préparer votre séance avec StudioHD.</p>
        </div>
        <div className="faq-list">
          {questions.map((item) => (
            <details className="faq-item" key={item.question}>
              <summary>{item.question}<span aria-hidden="true">+</span></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="location-section" aria-labelledby="location-title">
        <div>
          <p className="eyebrow"><span className="eyebrow-mark" /> Venez nous rencontrer</p>
          <h2 id="location-title">Retrouvez-nous à<br /><span>Nabeul.</span></h2>
        </div>
        <address>
          <strong>StudioHD</strong>
          <span>Rue Ali Belhouane</span>
          <span>Nabeul, Tunisie</span>
          <Link href="/reservations">Préparer votre séance <span aria-hidden="true">↗</span></Link>
        </address>
      </section>

      <section className="closing-note">
        <p className="eyebrow"><span className="eyebrow-mark" /> Simple, attentionné, à votre image</p>
        <h2>Vivez l’instant.<br /><span>Nous le garderons.</span></h2>
        <p>Racontez-nous ce que vous célébrez. Nous saurons saisir les sourires sincères, la joyeuse agitation et tout ce qui se trouve entre les deux.</p>
        <Link href="/reservations" className="btn">
          Organisons votre séance <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </main>
  );
}
