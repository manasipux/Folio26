import { Link, useParams } from 'react-router-dom';
import { caseStudyLabels as L, projects } from '../content';
import LazyImage from '../components/common/LazyImage';
import { usePageTitle } from '../components/common/usePageTitle';
import NotFound from './NotFound';
import PersonaPeek from '../components/work/PersonaPeek';
import PerchedBob from '../components/work/PerchedBob';
import SlideCarousel from '../components/work/SlideCarousel';
import Media from '../components/work/Media';
import ProcessStack from '../components/work/ProcessStack';
import ErrorStates from '../components/work/ErrorStates';
import ShowcaseCaseStudy from '../components/work/ShowcaseCaseStudy';
import './CaseStudy.css';
import './CaseStudyEnterprise.css';

/** Bob's glasses as a pointer (hotspot at the bridge). */
const GLASSES_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="56" height="28" viewBox="0 0 56 28">' +
  '<path d="M4 9 L1 6 M52 9 L55 6" stroke="#2a2633" stroke-width="2.5" stroke-linecap="round"/>' +
  '<rect x="3" y="7" width="21" height="16" rx="6" fill="#ffffff" fill-opacity="0.55" stroke="#2a2633" stroke-width="3"/>' +
  '<rect x="32" y="7" width="21" height="16" rx="6" fill="#ffffff" fill-opacity="0.55" stroke="#2a2633" stroke-width="3"/>' +
  '<path d="M24 13 q4 -4 8 0" fill="none" stroke="#2a2633" stroke-width="3" stroke-linecap="round"/>' +
  '<path d="M7 11 l5 -2 M36 11 l5 -2" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>' +
  '</svg>';
const GLASSES_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(GLASSES_SVG)}") 28 14, auto`;

/**
 * Template for /work/:slug — every field comes from the project in content.ts.
 * `standalone` (used by /case-study/:slug) drops every link to the rest of the site.
 */
export default function CaseStudy({ standalone = false }: { standalone?: boolean }) {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  usePageTitle(project?.title);


  if (!project) return <NotFound />;

  const cs = project.caseStudy;
  const next = projects[(index + 1) % projects.length];
  // Small, phone-first projects get their own one-off layout
  if (project.showcase) return <ShowcaseCaseStudy project={project} next={next} standalone={standalone} />;
  const meta = [
    [L.role, cs.role],
    [L.timeline, cs.timeline],
    [L.team, cs.team],
    [L.tools, cs.tools],
  ];

  return (
    <article className="page cs">
      {!standalone && (
        <Link to="/#work" className="cs__back">
          <span aria-hidden="true">←</span> {L.back}
        </Link>
      )}

      <header className="cs__header">
        <ul role="list" className="tag-list" aria-label="Tags">
          {project.tags.map((tag) => (
            <li key={tag} className="tag">
              {tag}
            </li>
          ))}
        </ul>
        <p className="cs__eyebrow">
          {project.eyebrow}
          {project.status === 'in-progress' && <span className="cs__status">{L.inProgress}</span>}
        </p>
        <h1 className="cs__title">{project.title}</h1>
        <div className="cs__context">
          <p className="cs__context-label">{L.context}</p>
          <p className="cs__overview">{cs.overview}</p>
        </div>
        {(project.liveUrl || project.related) && (
          <p className="cs__links">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                {L.viewLive} <span aria-hidden="true">↗</span>
              </a>
            )}
            {project.related
              ?.map((r) => ({ ...r, p: projects.find((x) => x.slug === r.slug) }))
              .filter((r) => r.p && !standalone)
              .map((r) => (
                <Link key={r.slug} to={`/work/${r.slug}`}>
                  {r.label}: {r.p!.title} <span aria-hidden="true">→</span>
                </Link>
              ))}
          </p>
        )}
      </header>

      <dl className="cs__meta">
        {meta.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <figure className="cs__hero">
        <LazyImage {...project.cover} eager width={1600} height={1000} />
      </figure>

      <section className="cs__section" aria-labelledby="cs-problem">
        <h2 id="cs-problem">{cs.problemLabel ?? L.problem}</h2>
        <p>
          {(() => {
            const p = cs.persona;
            const at = p ? cs.problem.indexOf(p.trigger) : -1;
            if (!p || at < 0) return cs.problem;
            return (
              <>
                {cs.problem.slice(0, at)}
                <PersonaPeek label={p.trigger} persona={p} />
                {cs.problem.slice(at + p.trigger.length)}
              </>
            );
          })()}
        </p>
        {cs.beforeAfter && (
          <div className="cs__ba">
            {(['before', 'after'] as const).map((k) => (
              <div key={k} className={`cs__ba-col cs__ba-col--${k}`}>
                <p className="cs__ba-label">
                  {cs.beforeAfter![k].label}
                  <span className="cs__ba-count">
                    {cs.beforeAfter![k].steps.length} steps
                  </span>
                </p>
                <ol className="cs__ba-steps">
                  {cs.beforeAfter![k].steps.map((st) => (
                    <li key={st}>{st}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        )}
      </section>

      {cs.spotlights && cs.spotlights.length > 0 && (
        <section className="cs__section cs__section--stack" aria-labelledby="cs-spotlights">
          <h2 id="cs-spotlights">{L.spotlights}</h2>
          <div className="cs__spotlights">
            {cs.spotlights.map((sp, i) => (
              <article key={i} className={`cs__spotlight${sp.wide ? ' cs__spotlight--wide' : ''}`}>
                {sp.slides && sp.slides.length > 0 ? (
                  <SlideCarousel slides={sp.slides} />
                ) : (
                  <figure>
                    <Media image={sp.image} />
                    {sp.image.caption && <figcaption>{sp.image.caption}</figcaption>}
                  </figure>
                )}
                <div className="cs__spotlight-text">
                  <p className="cs__spotlight-label">{sp.label}</p>
                  <h3>{sp.title}</h3>
                  {sp.body && <p>{sp.body}</p>}
                  <ul>
                    {sp.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {cs.process.length > 0 && (
        <section className="cs__section" aria-labelledby="cs-process">
          <h2 id="cs-process">{L.process}</h2>
          <ProcessStack steps={cs.process} />
        </section>
      )}

      {cs.tables?.map((t, ti) => (
        <section
          key={ti}
          className="cs__section"
          aria-labelledby={`cs-table-${ti}`}
          style={t.cursor === 'glasses' ? { cursor: GLASSES_CURSOR } : undefined}
        >
          <h2 id={`cs-table-${ti}`} className={t.cursor === 'glasses' ? 'cs__perched' : undefined}>
            {t.cursor === 'glasses' && <PerchedBob />}
            {t.title}
          </h2>
          <div className="cs__table-wrap">
            <table className="cs__table">
              {t.caption && <caption>{t.caption}</caption>}
              <thead>
                <tr>
                  {t.columns.map((c) => (
                    <th key={c} scope="col">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) =>
                      ci === 0 ? (
                        <th key={ci} scope="row">
                          {cell}
                        </th>
                      ) : (
                        <td key={ci} data-label={t.columns[ci]}>
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {cs.decisions && cs.decisions.length > 0 && (
        <section className="cs__section cs__section--stack" aria-labelledby="cs-decisions">
          <h2 id="cs-decisions">{L.decisions}</h2>
          <ul role="list" className="cs__decisions">
            {cs.decisions.map((d, i) => (
              <li key={i}>
                <h3>{d.title}</h3>
                {d.summary && <p className="cs__decision-summary">{d.summary}</p>}
                <details className="cs__decision-why">
                  <summary>{L.why}</summary>
                  <p>{d.body}</p>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}

      {cs.images.length > 0 && (
        <div className="cs__gallery">
          {cs.images.map((img, i) => (
            <figure key={i}>
              <LazyImage {...img} width={1200} height={750} />
              {img.caption && <figcaption>{img.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}

      {cs.errors && (
        <section className="cs__section cs__errors" aria-labelledby="cs-errors">
          <h2 id="cs-errors">{cs.errors.heading}</h2>
          <div>
            <p>{cs.errors.body}</p>
            {cs.errors.principles.length > 0 && (
            <ul className="cs__errors-list">
              {cs.errors.principles.map((pr) => (
                <li key={pr}>{pr}</li>
              ))}
            </ul>
            )}
            <ErrorStates set={cs.errors} />
          </div>
        </section>
      )}

      {cs.callout && (
        <aside className="cs__callout" aria-labelledby="cs-callout">
          <h2 id="cs-callout" className="cs__callout-chip">
            {/* AI sparkle */}
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
              <path
                d="M8 0.8 9.6 6.4 15.2 8 9.6 9.6 8 15.2 6.4 9.6 0.8 8 6.4 6.4Z"
                fill="currentColor"
              />
            </svg>
            {cs.callout.heading}
          </h2>
          <p>{cs.callout.body}</p>
        </aside>
      )}

      {cs.log && cs.log.length > 0 && (
        <section className="cs__section" aria-labelledby="cs-log">
          <h2 id="cs-log">{L.log}</h2>
          <ol role="list" className="cs__log">
            {cs.log.map((entry, i) => (
              <li key={i} className="cs__log-entry">
                <p className="cs__log-date">{entry.date}</p>
                <div className="cs__log-body">
                  <h3 className="cs__log-title">{entry.title}</h3>
                  <p>{entry.body}</p>
                  {entry.image && <LazyImage {...entry.image} className="cs__log-image" />}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="cs__section cs__outcome" aria-labelledby="cs-outcome">
        <h2 id="cs-outcome">{L.outcome}</h2>
        <div className="cs__outcome-body">
          {cs.outcomeStats && cs.outcomeStats.length > 0 && (
            <dl className="cs__stats">
              {cs.outcomeStats.map((st) => (
                <div key={st.value}>
                  <dt>{st.label}</dt>
                  <dd>{st.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <p>{cs.outcome}</p>
        </div>
      </section>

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
