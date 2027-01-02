import { useEffect, useRef, useState } from 'react';
import { bubbleFrames, bubbleSpot, placeFx, react, spinsAboutMiddle } from './thingReactions';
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

type Thing = { key: string; name: string; src: string; say: string };

/**
 * One big object at a time, swapping every couple of seconds. Poke one (hover
 * with a mouse, or tap) and it reacts as it does on the live site. The cycle
 * waits while you play. With reduced motion it holds still and only the bubble shows.
 */
function ThingCycle({ things, caption }: { things: Thing[]; caption?: string }) {
  const [i, setI] = useState(0);
  const hold = useRef(false); // pointer over it, or mid-reaction
  const busy = useRef(false);
  const stage = useRef<HTMLButtonElement>(null);
  const pic = useRef<HTMLSpanElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const shade = useRef<HTMLSpanElement>(null);
  const fx = useRef<HTMLSpanElement>(null);
  const say = useRef<HTMLElement>(null);
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce.current) return;
    things.forEach((t) => (new Image().src = withBase(t.src)));
    const id = window.setInterval(() => {
      if (!hold.current) setI((n) => (n + 1) % things.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [things]);

  const thing = things[i];

  const poke = () => {
    if (busy.current || !stage.current || !pic.current || !img.current || !shade.current || !fx.current || !say.current) return;
    busy.current = true;
    hold.current = true;
    const { start } = placeFx(thing.key, fx.current, img.current, stage.current);
    Object.assign(say.current.style, bubbleSpot(thing.key, start));
    const h = img.current.getBoundingClientRect().height;
    pic.current.style.transformOrigin = spinsAboutMiddle.has(thing.key) ? `50% calc(100% - ${h / 2}px)` : '50% 100%';
    pic.current.style.fontSize = fx.current.style.fontSize;
    const bubble = say.current.animate(reduce.current ? [{ opacity: 1 }, { opacity: 1 }] : bubbleFrames, { duration: 1300 });
    const done = reduce.current
      ? bubble.finished
      : react[thing.key]({ pic: pic.current, shade: shade.current, fx: fx.current, clip: stage.current }).finished;
    done.catch(() => {}).then(() => {
      busy.current = false;
      if (!stage.current?.matches(':hover')) hold.current = false;
    });
  };

  return (
    <div className="sc-cycle">
      <button
        ref={stage}
        type="button"
        className="sc-cycle__stage"
        aria-label={`Poke ${thing.name}`}
        onClick={poke}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return;
          hold.current = true;
          if (!e.buttons) poke();
        }}
        onPointerLeave={() => {
          if (!busy.current) hold.current = false;
        }}
      >
        <span ref={shade} className="sc-cycle__shade" />
        <span ref={pic} className="sc-cycle__pic">
          <img ref={img} key={i} className="sc-cycle__thing" src={withBase(thing.src)} alt="" />
        </span>
        <span ref={fx} className="sc-cycle__fx" aria-hidden="true">
          <em ref={say}>{thing.say}</em>
        </span>
      </button>
      {caption && (
        <p className="sc-cycle__caption" aria-hidden="true">
          {caption}
        </p>
      )}
    </div>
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

      {/* ---------- Hero: title on the left, the product's objects cycling on the right ---------- */}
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
        {sc.things && <ThingCycle things={sc.things} caption={sc.thingsCaption} />}
      </header>

      {sc.credits && <p className="sc-credits">{sc.credits}</p>}
      {sc.facts && (
        <dl className="sc-meta">
          {sc.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.link ? <LinkedText value={f.value} link={f.link} /> : f.value}</dd>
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

      {/* ---------- Demo video: the screen recording on its own, no phone frame ---------- */}
      {sc.demo && (
        <section className="sc-section sc-demo" aria-labelledby="sc-demo">
          <div>
            <h2 id="sc-demo" className="sc-heading">
              {sc.demo.heading}
            </h2>
            <p className="sc-body">{sc.demo.body}</p>
          </div>
          <video
            className="sc-demo__video"
            src={withBase(sc.demo.src)}
            poster={withBase(sc.demo.poster)}
            aria-label={sc.demo.label}
            width={1024}
            height={576}
            controls
            playsInline
            preload="none"
          />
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
      {sc.beats && (
      <section className="sc-section sc-film" aria-labelledby="sc-beats">
        <h2 id="sc-beats" className="sc-heading">
          {sc.beats!.heading}
        </h2>
        {sc.beats!.intro && <p className="sc-intro">{sc.beats!.intro}</p>}
        <ol role="list" className="sc-row sc-beats" tabIndex={0} aria-label={sc.beats!.heading}>
          {sc.beats!.items.map((b) => (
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
      )}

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

/** Renders `value`, with `link.text` inside it as a link that opens in a new tab */
function LinkedText({ value, link }: { value: string; link: { text: string; href: string } }) {
  const i = value.indexOf(link.text);
  if (i < 0) return <>{value}</>;
  return (
    <>
      {value.slice(0, i)}
      <a href={link.href} target="_blank" rel="noreferrer">
        {link.text}
        <span className="visually-hidden">
          {link.href.includes('linkedin.com') ? ' on LinkedIn' : ''} (opens in a new tab)
        </span>
      </a>
      {value.slice(i + link.text.length)}
    </>
  );
}
