import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { about, home, projects, resume, site } from "../content";
import { withBase } from "../components/common/LazyImage";
import ProjectCard from "../components/work/ProjectCard";
import ClearWord from "../components/home/ClearWord";
import TangledWords from "../components/home/TangledWords";
import HeavyWord from "../components/home/HeavyWord";
import StackedWord from "../components/home/StackedWord";
import { badgeBeep } from "../components/home/badgeBeep";
import { usePageTitle } from "../components/common/usePageTitle";
import "./Work.css";
import "./WorkEditorial.css";
import "./Home.css";

/**
 * Editorial homepage: headline and ID card, then selected work. Clicking the ID card
 * (or "About me" in the navigation, which links to /#about) opens the About section
 * under the headline. Contact details live in the site footer.
 * The earlier photo-of-a-desk homepage is still in components/home/DeskScene.tsx;
 * to bring it back, render <DeskScene /> here and restore the home special-casing in Layout.
 */
export default function Home() {
  usePageTitle();
  const ed = home.editorial;
  const featured = projects.filter((p) => !p.sideQuest);
  const sideQuests = projects.filter((p) => p.sideQuest);
  // Headline: one of three versions, each with a small quirk (see content.ts).
  // Preview builds (VITE_HERO_SWITCH=1) get a switch to compare them.
  const [variant, setVariant] = useState(ed.heroVariant);

  // About opens from the ID card, or arrives open via /#about
  const { hash, key } = useLocation();
  const navigate = useNavigate();
  const [aboutOpen, setAboutOpen] = useState(hash === "#about");
  const aboutRef = useRef<HTMLElement>(null);
  // Going anywhere else from the navigation (Home, Work, Contact) closes About at once,
  // without the fold animation, so the page doesn't shift under the scroll.
  // (The card and Close button update the address with REPLACE, so they're left alone.)
  const navType = useNavigationType();
  const [closeInstantly, setCloseInstantly] = useState(false);
  useEffect(() => {
    if (hash === "#about" || navType === "REPLACE") return;
    setAboutOpen((open) => {
      if (open) setCloseInstantly(true);
      return false;
    });
    const t = window.setTimeout(() => setCloseInstantly(false), 60);
    // Home in the navigation, while already on the homepage: back to the top
    if (hash === "" && navType === "PUSH")
      window.scrollTo({ top: 0, behavior: "smooth" });
    return () => window.clearTimeout(t);
  }, [hash, key, navType]);
  // "Work" in the navigation (and the case study back link) lands on /#work
  const workRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (hash !== "#work") return;
    const t = window.setTimeout(
      () =>
        workRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      80,
    );
    return () => window.clearTimeout(t);
  }, [hash, key]);
  useEffect(() => {
    if (hash !== "#about") return;
    setAboutOpen(true);
    const t = window.setTimeout(
      () =>
        aboutRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        }),
      80,
    );
    return () => window.clearTimeout(t);
  }, [hash, key]);
  const toggleAbout = () => {
    const next = !aboutOpen;
    // Checking in: the badge reader beeps when the card opens About
    if (next) badgeBeep();
    setAboutOpen(next);
    // On phones the panel opens right under the card; bring it into view once it has grown.
    if (next && window.matchMedia("(max-width: 900px)").matches) {
      window.setTimeout(
        () =>
          aboutRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          }),
        450,
      );
    }
    navigate(
      { hash: next ? "#about" : "" },
      { replace: true, preventScrollReset: true },
    );
  };

  return (
    <div className="page home">
      <header className="home__hero">
        <div className="home__hero-text">
          <p className="home__label">
            {site.name} · {ed.label}
          </p>
          <h1 className={`home__heading home__heading--${variant}`}>
            {variant === "stack" ? <HeroStack /> : variant === "heavy" ? <HeroHeavy /> : <HeroClassic />}
          </h1>
          {import.meta.env.VITE_HERO_SWITCH === "1" && (
            <div className="home__hero-switch" role="group" aria-label="Headline version">
              {(["classic", "heavy", "stack"] as const).map((v, i) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={variant === v}
                  onClick={() => setVariant(v)}
                >
                  {i === 0 ? "Current" : `Option ${i}`}
                </button>
              ))}
            </div>
          )}
          <p className="home__intro">
            <strong>{ed.introLead}</strong> {variant === "classic" ? ed.introRest : ed.introRestNew}
          </p>
        </div>

        {/* My ID card, hanging from its lanyard. Click it to open the About section. */}
        <div className="idcard">
          <span className="idcard__strap" aria-hidden="true" />
          <span className="idcard__clip" aria-hidden="true" />
          <button
            type="button"
            className="idcard__card"
            aria-expanded={aboutOpen}
            aria-controls="about"
            onClick={toggleAbout}
          >
            <span className="visually-hidden">{ed.aboutLabel}: </span>
            <span className="idcard__slot" aria-hidden="true" />
            <img
              className="idcard__photo"
              src={withBase(about.photo.src)}
              alt=""
              width={800}
              height={1000}
              decoding="async"
            />
            <span className="idcard__name">{site.name}</span>
            <span className="idcard__role">{ed.card.role}</span>
            <span className="idcard__place">{site.location}</span>
            <span className="idcard__band" aria-hidden="true">
              {ed.card.band}
            </span>
          </button>
          <p className="idcard__hint" aria-hidden="true">
            {aboutOpen ? (
              ed.aboutClose
            ) : (
              <>
                <span className="idcard__hint-mouse">{ed.cardHint}</span>
                <span className="idcard__hint-touch">{ed.cardHintTouch}</span>
              </>
            )}{" "}
            <span>{aboutOpen ? "↑" : "↓"}</span>
          </p>
        </div>
        <div
          className={`home__about-wrap${aboutOpen ? " is-open" : ""}${closeInstantly ? " is-instant" : ""}`}
        >
          <section
            id="about"
            ref={aboutRef}
            className="home__about"
            aria-labelledby="home-about"
            inert={!aboutOpen}
          >
            <div className="home__about-card">
              <div className="home__about-head">
                <p className="home__label">{ed.aboutLabel}</p>
                <button
                  type="button"
                  className="home__more home__about-close"
                  onClick={toggleAbout}
                >
                  {ed.aboutClose} <span aria-hidden="true">×</span>
                </button>
              </div>
              <div className="home__about-body">
                <h2 id="home-about" className="home__about-headline">
                  {about.headline}
                </h2>
                <div className="home__about-copy">
                  {about.short.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  <a
                    className="home__about-resume"
                    href={withBase(resume.href)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View my résumé <span aria-hidden="true">↗</span>
                    <span className="visually-hidden">
                      {" "}
                      ({resume.note}, opens in a new tab)
                    </span>
                  </a>
                  <details className="home__about-more">
                    <summary>{about.longToggleLabel}</summary>
                    {about.long.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </details>
                </div>
              </div>
              <div className="home__timeline">
                <p className="home__label">{about.timelineLabel}</p>
                <ol className="timeline">
                  {about.timeline.map((t) => (
                    <li
                      key={t.when}
                      className={`timeline__item${"current" in t && t.current ? " is-current" : ""}`}
                    >
                      <span className="timeline__dot" aria-hidden="true" />
                      <p className="timeline__when">{t.when}</p>
                      <p className="timeline__role">{t.org}</p>
                      <p className="timeline__org">{t.role}</p>
                      <p className="timeline__note">{t.note}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        </div>
      </header>

      <section
        id="work"
        ref={workRef}
        className="home__section"
        aria-labelledby="home-work"
      >
        <div className="home__section-head">
          <h2 id="home-work">{ed.workHeading}</h2>
        </div>
        <div className="work">
          <div className="bento">
            {featured.map((project, i) => (
              <ProjectCard
                key={project.slug}
                project={project}
                className={`bento__${"ab"[i]}`}
              />
            ))}
          </div>
        </div>
      </section>

      {sideQuests.length > 0 && (
        <section id="side-quests" className="home__section" aria-labelledby="home-quests">
          <div className="home__section-head">
            <h2 id="home-quests">{ed.sideQuestsHeading}</h2>
          </div>
          <p className="quests__intro">{ed.sideQuestsIntro}</p>
          <ul role="list" className="quests">
            {sideQuests.map((q) => (
              <li key={q.slug}>
                <Link to={`/work/${q.slug}`} className="quest">
                  <span className="quest__text">
                    <span className="quest__label">{q.sideQuest!.label}</span>
                    <span className="quest__title">{q.title}</span>
                    <span className="quest__summary">{q.summary}</span>
                    <span className="quest__go">
                      Have a look <span aria-hidden="true">→</span>
                    </span>
                  </span>
                  <img
                    className="quest__pic"
                    src={withBase(q.sideQuest!.image.src)}
                    alt={q.sideQuest!.image.alt}
                    width={q.sideQuest!.image.width}
                    height={q.sideQuest!.image.height}
                    loading="lazy"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** The original headline: one word behind frosted glass, two words with jumbled letters.
 *  Clearing the glass also untangles the letters. */
function HeroClassic() {
  const ed = home.editorial;
  const [untangled, setUntangled] = useState(false);
  const [before, after] = home.heading.split(ed.clearWord);
  const [middle, end] = after === undefined ? [] : after.split(ed.tangledWords);
  const untangle = () => setUntangled(true);
  // Don't leave the jumble for a skimming reader to mistake for a typo:
  // the letters slide into order on their own shortly after the page loads.
  useEffect(() => {
    const t = window.setTimeout(untangle, 1800);
    return () => window.clearTimeout(t);
  }, []);
  if (after === undefined) return <>{home.heading}</>;
  return (
    <>
      {before}
      <ClearWord onClear={untangle}>{ed.clearWord}</ClearWord>
      {end === undefined ? (
        after
      ) : (
        <>
          {middle}
          <TangledWords text={ed.tangledWords} untangled={untangled} onUntangle={untangle} />
          {end}
        </>
      )}
    </>
  );
}

/** Splits text around the first occurrence of a word: [before, after] */
function around(text: string, word: string): [string, string] {
  const i = text.indexOf(word);
  return i < 0 ? [text, ""] : [text.slice(0, i), text.slice(i + word.length)];
}

function HeroHeavy() {
  const h = home.editorial.heroHeavy;
  // The two words can come in either order
  const parts = h.text.split(new RegExp(`(${h.heavyWord}|${h.lightWord})`));
  return (
    <>
      {parts.map((part, i) =>
        part === h.heavyWord ? (
          <HeavyWord key={i} text={part} />
        ) : part === h.lightWord ? (
          <span key={i} className="home__light">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

function HeroStack() {
  const h = home.editorial.heroStack;
  const [before, after] = around(h.quiet, h.stackWord);
  return (
    <>
      <span className="home__heading-quiet">
        {before}
        {h.quiet.includes(h.stackWord) && <StackedWord text={h.stackWord} />}
        {after}{" "}
      </span>
      {h.claim}
    </>
  );
}
