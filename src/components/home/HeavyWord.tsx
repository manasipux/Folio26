import { useEffect, useRef, useState } from "react";
import "./HeavyWord.css";

/**
 * A word that starts in the heaviest weight of the font, sitting a little low as if
 * weighed down, then eases into the headline's regular weight shortly after the page
 * loads. Hovering it puts the weight back on; moving away lifts it off again.
 * With reduced motion it simply shows settled.
 */
export default function HeavyWord({ text, delay = 1400 }: { text: string; delay?: number }) {
  const [light, setLight] = useState(false);
  const [hover, setHover] = useState(false);
  // The timer starts once the word is fully on screen (on phones the headline sits below the ID card)
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let t = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        t = window.setTimeout(() => setLight(true), delay);
      },
      { threshold: 1 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, [delay]);
  const heavy = !light || hover;
  return (
    <span
      ref={ref}
      className={`heavyword${heavy ? "" : " is-light"}`}
      onMouseEnter={() => light && setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {text}
    </span>
  );
}
