import { useEffect, useRef, useState } from "react";
import "./StackedWord.css";

/**
 * A word with a few faint copies stacked behind it, like a pile of documents.
 * The pile collapses into the single word shortly after the page loads; hovering
 * the word fans the pile back out. With reduced motion it simply shows the word.
 */
export default function StackedWord({
  text,
  copies = 3,
  delay = 1400,
}: {
  text: string;
  copies?: number;
  delay?: number;
}) {
  const [collapsed, setCollapsed] = useState(false);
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
        t = window.setTimeout(() => setCollapsed(true), delay);
      },
      { threshold: 1 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, [delay]);
  const stacked = !collapsed || hover;
  return (
    <span
      ref={ref}
      className={`stackword${stacked ? "" : " is-collapsed"}`}
      onMouseEnter={() => collapsed && setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {Array.from({ length: copies }, (_, i) => (
        <span
          key={i}
          className="stackword__ghost"
          aria-hidden="true"
          style={{ "--i": copies - i } as React.CSSProperties}
        >
          {text}
        </span>
      ))}
      <span className="stackword__word">{text}</span>
    </span>
  );
}
