import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { caseStudyLabels as L, projects, type Project } from '../../content';
import LazyImage, { withBase } from '../common/LazyImage';
import './ShowcaseCaseStudy.css';

/** A phone-shaped frame around a screen (image or video). */
function Phone({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`sc-phone ${className}`}>
      <div className="sc-phone__screen">{children}</div>
    </div>
  );
}

/** The film, muted and looping, playing only while on screen. Controls instead of autoplay with reduced motion. */
function Film({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const r = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduce(r);
    const v = ref.current;
    if (!v || r || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), {
      threshold: 0.3,
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={withBase(src)}
      poster={withBase(poster)}
      aria-label={alt}
      muted
      loop
      playsInline
      preload="metadata"
      controls={reduce}
    />
  );
}

/**
 * One-off case study layout for small, phone-first projects (e.g. One Big Rep).
 * Everything it shows comes from `project.showcase` in content.ts.
 */
export default function ShowcaseCaseStudy({
  project,
  next,
  standalone,
}: {
  project: Project;
  next?: Project;
  standalone: boolean;
}) {
  const sc = project.showcase!;
  const related = (project.related ?? [])
    .map((r) => ({ ...r, p: projects.find((x) => x.slug === r.slug) }))
    .filter((r) => r.p && !standalone);

  return (
    <article className="page sc">
      {!standalone && (
        <Link to="/#work" className="cs__back">
          <span aria-hidden="true">←</span> {L.back}
        </Link>
      )}

      {/* ---------- Hero: title on the left, the film playing in a phone on the right ---------- */}
      <header className="sc-hero">
        <div className="sc-hero__text">
          <p className="sc-hero__eyebrow">{project.eyebrow}</p>
          <h1 className="sc-hero__title">{project.title}</h1>
          <p className="sc-hero__tagline">{sc.tagline}</p>
          <ul role="list" className="sc-hero__chips">
            {sc.chips.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          {project.liveUrl && (
            <div className="sc-hero__actions">
              <a className="sc-btn" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                {sc.liveLabel} <span aria-hidden="true">↗</span>
              </a>
            </div>
          )}
        </div>
        <Phone className="sc-phone--hero">
          <Film {...sc.film} />
        </Phone>
        {/* The product's own line-up of things your year might weigh as much as */}
        <div
          className="sc-things"
          aria-hidden="true"
          style={{ backgroundImage: `url(${withBase('/images/obr-things.webp')})` }}
        />
      </header>

      {sc.credits && <p className="sc-credits">{sc.credits}</p>}
      {sc.facts && (
        <dl className="sc-meta">
          {sc.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* ---------- The brief ---------- */}
      <section className="sc-brief" aria-labelledby="sc-brief">
        <h2 id="sc-brief" className="sc-label">
          {sc.brief.label}
        </h2>
        <figure className="sc-brief__quote">
          <blockquote>
            <p>{sc.brief.quote}</p>
          </blockquote>
          <figcaption>{sc.brief.source}</figcaption>
        </figure>
        <p className="sc-brief__take">{sc.brief.take}</p>
      </section>

      {/* ---------- How it works: four phones ---------- */}
      {sc.steps && (
      <section className="sc-section" aria-labelledby="sc-steps">
        <h2 id="sc-steps" className="sc-heading">
          {sc.steps!.heading}
        </h2>
        {sc.steps!.intro && <p className="sc-intro">{sc.steps!.intro}</p>}
        <ol role="list" className="sc-row sc-steps" tabIndex={0} aria-label={sc.steps!.heading}>
          {sc.steps!.items.map((st) => (
            <li key={st.label} className="sc-step">
              <Phone>
                <LazyImage {...st.image} />
              </Phone>
              <h3>{st.label}</h3>
              <p>{st.body}</p>
            </li>
          ))}
        </ol>
      </section>
      )}

      {/* ---------- Brief -> decisions ---------- */}
      {sc.decisions && (
        <section className="sc-section" aria-labelledby="sc-decisions">
          <h2 id="sc-decisions" className="sc-heading">
            {sc.decisions.heading}
          </h2>
          {sc.decisions.intro && <p className="sc-intro">{sc.decisions.intro}</p>}
          <ol role="list" className="sc-decisions">
            {sc.decisions.items.map((d) => (
              <li key={d.title} className="sc-decision">
                <Phone className="sc-phone--thumb">
                  <LazyImage {...d.image} />
                </Phone>
                <div>
                  <p className="sc-decision__brief">{d.brief}</p>
                  <h3>{d.title}</h3>
                  <p>{d.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ---------- The film, beat by beat: a filmstrip ---------- */}
      <section className="sc-section sc-film" aria-labelledby="sc-beats">
        <h2 id="sc-beats" className="sc-heading">
          {sc.beats.heading}
        </h2>
        {sc.beats.intro && <p className="sc-intro">{sc.beats.intro}</p>}
        <ol role="list" className="sc-row sc-beats" tabIndex={0} aria-label={sc.beats.heading}>
          {sc.beats.items.map((b) => (
            <li key={b.caption} className="sc-beat">
              <p className={`sc-beat__act${b.act ? '' : ' sc-beat__act--empty'}`} aria-hidden={!b.act}>
                {b.act ?? '·'}
              </p>
              <Phone className="sc-phone--small">
                <LazyImage {...b.image} />
              </Phone>
              <p className="sc-beat__caption">{b.caption}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Who it's for ---------- */}
      {sc.audiences && (
      <section className="sc-section sc-split" aria-labelledby="sc-aud">
        <Phone>
          <LazyImage {...sc.audiences!.image} />
        </Phone>
        <div>
          <h2 id="sc-aud" className="sc-heading">
            {sc.audiences!.heading}
          </h2>
          <p className="sc-body">{sc.audiences!.body}</p>
        </div>
      </section>
      )}

      {/* ---------- On the web: browser frames ---------- */}
      {sc.web && (
        <section className="sc-section" aria-labelledby="sc-web">
          <h2 id="sc-web" className="sc-heading">
            {sc.web.heading}
          </h2>
          <p className="sc-body">{sc.web.body}</p>
          <div className="sc-web">
            {[sc.web.image, sc.web.film].filter(Boolean).map((img) => (
              <div key={img!.src} className="sc-browser">
                <div className="sc-browser__bar" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <LazyImage {...img!} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Outcome ---------- */}
      {sc.outcome && (
      <section className="sc-section sc-outcome" aria-label={sc.outcome.heading ?? 'Try it'}>
        {sc.outcome.heading && <h2 className="sc-heading">{sc.outcome.heading}</h2>}
        <p className="sc-body">{sc.outcome.body}</p>
        <div className="sc-actions">
          {project.liveUrl && (
            <a className="sc-btn" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              {sc.liveLabel} <span aria-hidden="true">↗</span>
            </a>
          )}
          {related.map((r) => (
            <Link key={r.slug} className="sc-link" to={`/work/${r.slug}`}>
              {r.label}: {r.p!.title} <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>
      )}

      {!standalone && next && next.slug !== project.slug && (
        <Link to={`/work/${next.slug}`} className="cs__next">
          <span className="cs__next-label">{L.next}</span>
          <span className="cs__next-title">
            {next.title} <span aria-hidden="true">→</span>
          </span>
        </Link>
      )}
    </article>
  );
}
