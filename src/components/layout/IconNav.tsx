import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { nav } from "../../content";
import NavIcon from "./NavIcons";
import "./IconNav.css";

/**
 * Navigation: a black drawer on the left edge showing icons; it slides open to show the labels on hover
 * or keyboard focus. On phones, a tab on the bottom edge with the current page's label.
 * Home and case studies use real routes; Work and About me are sections of the homepage;
 * Contact me scrolls to the footer on whatever page you're on.
 */
export default function IconNav() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  // Which part of the page you're looking at, worked out from the scroll position,
  // so the selected icon follows you as you scroll (e.g. Contact me over the footer).
  const [spy, setSpy] = useState<"home" | "work" | "about" | "contact" | null>(null);
  const atContact = spy === "contact";
  const onHomeAbout =
    !atContact && pathname === "/" && (spy ? spy === "about" : hash === "#about");
  // Work: the homepage section, and any case study under /work/
  const onWork =
    !atContact &&
    (pathname.startsWith("/work/") ||
      (pathname === "/" && (spy ? spy === "work" : hash === "#work")));

  // Over the black footer the drawer switches to its light version, so the two don't merge
  const navRef = useRef<HTMLElement>(null);
  const [onDark, setOnDark] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const nav = navRef.current?.getBoundingClientRect();
        const footer = document
          .getElementById("contact")
          ?.getBoundingClientRect();
        const vh = window.innerHeight;
        // Section under the reading line, about 40% down the screen
        const line = vh * 0.4;
        const inView = (id: string, at = line) => {
          const r = document.getElementById(id)?.getBoundingClientRect();
          return !!r && r.height > 0 && r.top < at && r.bottom > line;
        };
        const footerIn = !!footer && footer.top < vh * 0.6;
        setSpy(
          footerIn
            ? "contact"
            : pathname === "/"
              ? inView("work")
                ? "work"
                : inView("about", vh * 0.75) && document.querySelector(".home__about-wrap.is-open")
                  ? "about"
                  : "home"
              : null,
        );
        if (!nav || !footer) return setOnDark(false);
        // Dark once the footer reaches the middle of the drawer
        setOnDark(
          footer.top < nav.top + nav.height / 2 && footer.bottom > nav.top,
        );
      });
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [pathname, hash]);

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      className={`icon-nav${onDark ? " icon-nav--on-dark" : ""}`}
    >
      <ul role="list" className="icon-nav__list">
        {nav.map((item) => {
          const inner = (
            <>
              <span className="icon-nav__icon">
                <NavIcon id={item.id} />
              </span>
              <span className="icon-nav__label">{item.label}</span>
            </>
          );
          // Contact: stay on this page and scroll down to the footer
          if (item.id === "contact") {
            return (
              <li key={item.id}>
                <a
                  href="#contact"
                  className={`icon-nav__item${atContact ? " active" : ""}`}
                  aria-current={atContact ? "location" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(
                      { pathname, hash: "#contact" },
                      { preventScrollReset: true },
                    );
                  }}
                >
                  {inner}
                </a>
              </li>
            );
          }
          // About and Work: sections of the homepage (/#about, /#work)
          if (item.id === "about" || item.id === "work") {
            const on = item.id === "about" ? onHomeAbout : onWork;
            return (
              <li key={item.id}>
                <Link
                  to={item.to}
                  className={`icon-nav__item${on ? " active" : ""}`}
                  aria-current={on ? "location" : undefined}
                >
                  {inner}
                </Link>
              </li>
            );
          }
          return (
            <li key={item.id}>
              <NavLink
                to={item.to}
                end={item.id === "home"}
                className={({ isActive }) => {
                  const active =
                    item.id === "home"
                      ? isActive && !onHomeAbout && !onWork && !atContact
                      : isActive && !atContact;
                  return `icon-nav__item${active ? " active" : ""}`;
                }}
              >
                {inner}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
