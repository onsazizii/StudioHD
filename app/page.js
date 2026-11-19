import Link from "next/link";
import SuggestedPacks from "./components/SuggestedPacks";

const stories = [
  {
    number: "01",
    title: "Weddings",
    description: "The big feelings, happy tears, and little in-between moments.",
    image: "portfolio-wedding",
    imageDescription: "A newly married couple walking together by the sea",
  },
  {
    number: "02",
    title: "Baby shoots",
    description: "Soft, natural portraits of your family’s newest chapter.",
    image: "portfolio-baby",
    imageDescription: "A baby photographed in soft natural light",
  },
  {
    number: "03",
    title: "Events",
    description: "The people, details, and energy that make a gathering yours.",
    image: "portfolio-event",
    imageDescription: "A warmly lit celebration with guests",
  },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-mark" /> Photography for all your good days</p>
          <h1>The moments<br />you&apos;ll <span>always keep.</span></h1>
          <p className="hero-description">
            From wedding-day butterflies to the newest little person in your life,
            we make honest, beautiful photographs that feel like you.
          </p>
          <div className="hero-actions">
            <Link href="/reservations" className="btn">
              Plan your session <span aria-hidden="true">↗</span>
            </Link>
            <a href="#stories" className="text-link">See the stories <span aria-hidden="true">↓</span></a>
          </div>
          <p className="hero-caption">WEDDINGS <span>·</span> LITTLE ONES <span>·</span> BIG DAYS</p>
        </div>

        <div className="hero-art hero-photo" role="img" aria-label="A newly married couple walking together on the beach">
          <span className="hero-photo-label">YOUR STORY, JUST AS IT FELT</span>
          <span className="hero-photo-index">STUDIOHD · N° 01</span>
        </div>
      </section>

      <section className="services" id="sessions">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Suggested session packs</p>
            <h2>A lovely place<br />to <span>begin.</span></h2>
          </div>
          <p className="section-intro">
            Pick a starting point. We&apos;ll help you shape the rest around your day.
          </p>
        </div>
        <SuggestedPacks />
      </section>

      <section className="stories-section" id="stories">
        <div className="stories-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-mark" /> A few favourite frames</p>
            <h2>Every chapter<br />has its <span>magic.</span></h2>
          </div>
          <p>Big celebrations, new beginnings, and all the small things you&apos;ll want to remember.</p>
        </div>
        <div className="portfolio-grid" aria-label="Photography portfolio">
          {stories.map((story) => (
            <article className="portfolio-card" key={story.number}>
              <div
                className={`portfolio-image ${story.image}`}
                role="img"
                aria-label={story.imageDescription}
              />
              <div className="portfolio-caption">
                <span className="service-number">{story.number}</span>
                <h3>{story.title}</h3>
                <p>{story.description}</p>
                <Link href="/reservations" aria-label={`Book ${story.title.toLowerCase()} photography`}>
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="closing-note">
        <p className="eyebrow"><span className="eyebrow-mark" /> Easygoing, thoughtful, all yours</p>
        <h2>Be in the moment.<br /><span>We&apos;ll keep it.</span></h2>
        <p>Tell us what you&apos;re celebrating. We&apos;ll make a little space for the real smiles, happy chaos, and everything in between.</p>
        <Link href="/reservations" className="btn">
          Let&apos;s make a plan <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </main>
  );
}
