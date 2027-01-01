/**
 * One Big Rep's object reactions, ported from the live site's landing carousel
 * (same keyframes, timings and particles), so poking an object here feels the same.
 *
 * Positions use the site's units: 1em = 56px of the original 560px-tall sprite sheet.
 */

/** Where each object sat in the original sprite: x from–to, and its height. */
export const sprite: Record<string, { from: number; to: number; height: number }> = {
  elephant: { from: 60, to: 470, height: 368 },
  station: { from: 589, to: 963, height: 300 },
  truck: { from: 1082, to: 1547, height: 349 },
  toaster: { from: 1666, to: 2096, height: 282 },
  liberty: { from: 2215, to: 2351, height: 492 },
  moon: { from: 2469, to: 2708, height: 310 },
  car: { from: 2826, to: 3297, height: 266 },
  liner: { from: 3415, to: 4110, height: 380 },
  cow: { from: 4228, to: 4563, height: 278 },
  eiffel: { from: 4681, to: 4981, height: 526 },
  bus: { from: 5100, to: 5572, height: 369 },
  shuttle: { from: 5691, to: 6018, height: 490 },
  a380: { from: 6137, to: 6635, height: 309 },
};
const order = Object.keys(sprite);
const SHEET = 6694;
const GROUND = 534; // the floor line in the sprite, in px from the top

/** The left edge of an object's slot in the original carousel (halfway to its neighbour). */
function slotStart(key: string) {
  const i = order.indexOf(key);
  if (i === 0) return 0;
  return (sprite[order[i - 1]].to + sprite[key].from) / 2;
}
function slotEnd(key: string) {
  const i = order.indexOf(key);
  const next = order[i + 1];
  return next ? (sprite[key].to + sprite[next].from) / 2 : (sprite[key].to + SHEET * 2 - sprite[key].to) / 2;
}

/** Objects that spin about their middle rather than their feet */
export const spinsAboutMiddle = new Set(['station', 'moon', 'a380', 'cow']);

/**
 * Lay out the effects layer so the site's em-based positions line up with the
 * object as it is drawn here. Returns the px size of 1em.
 */
export function placeFx(key: string, fx: HTMLElement, img: HTMLImageElement, stage: HTMLElement) {
  const g = sprite[key];
  const box = img.getBoundingClientRect();
  const st = stage.getBoundingClientRect();
  const scale = box.height / g.height;
  const em = 56 * scale;
  const start = slotStart(key);
  Object.assign(fx.style, {
    fontSize: `${em}px`,
    left: `${box.left - st.left - (g.from - start) * scale}px`,
    bottom: `${st.bottom - box.bottom - (560 - GROUND) * scale}px`,
    width: `${(slotEnd(key) - start) / 56}em`,
  });
  return { em, start };
}

/** Where the speech bubble goes, in the site's units */
export function bubbleSpot(key: string, start: number) {
  const g = sprite[key];
  const x = g.height > 480 ? g.to - 10 : (g.from + g.to) / 2;
  // Percentages, as on the site: the bubble's own font size would skew em units
  const width = slotEnd(key) - start;
  return { left: `${((x - start) / width) * 100}%`, top: `${(Math.max(30, GROUND - g.height - 95) / 560) * 100}%` };
}

// ---------------------------------------------------------------------------
// Animation helpers, as on the site
// ---------------------------------------------------------------------------
const OUT = 'cubic-bezier(0.2, 0.7, 0.3, 1)';
const IN = 'cubic-bezier(0.6, 0, 0.9, 0.5)';
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export type Ctx = { pic: HTMLElement; shade: HTMLElement; fx: HTMLElement; clip: HTMLElement };
type Frame = [number, string, string?];

const move = (c: Ctx, ms: number, frames: Frame[]) =>
  c.pic.animate(
    frames.map(([offset, transform, easing = 'ease-in-out']) => ({ offset, transform, easing })),
    { duration: ms },
  );

const shrinkShade = (c: Ctx, ms: number, from = 0.2, to = 0.8) =>
  c.shade.animate(
    [{}, { offset: from, transform: 'scale(0.55)', opacity: 0.35 }, { offset: to, transform: 'scale(0.55)', opacity: 0.35 }, {}],
    { duration: ms, easing: 'ease-in-out' },
  );

type Burst = {
  x: number;
  y: number;
  dx: [number, number];
  dy: [number, number];
  fall?: number;
  size?: number;
  ms?: number;
  colours: string[];
  delay?: number;
  round?: boolean;
};
function burst(c: Ctx, n: number, { x, y, dx, dy, fall = 0, size = 0.3, ms = 800, colours, delay = 0, round = true }: Burst) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    const s = size * rand(0.6, 1.3);
    const tx = rand(...dx);
    const ty = rand(...dy);
    p.style.cssText = `left:${x}em;bottom:${y}em;width:${s}em;height:${s}em;background:${colours[i % colours.length]};${round ? '' : 'border-radius:15%;'}`;
    c.fx.append(p);
    p.animate(
      [
        { transform: 'translate(-50%, 50%) scale(0.4)', opacity: 1, easing: OUT },
        { offset: 0.5, transform: `translate(${tx * 0.8}em, ${-ty}em) scale(1)`, opacity: 1, easing: IN },
        { transform: `translate(${tx}em, ${-ty + fall}em) scale(0.7)`, opacity: 0 },
      ],
      { duration: ms * rand(0.8, 1.2), delay: delay + i * (ms / n) * 0.5, fill: 'both' },
    ).finished.finally(() => p.remove());
  }
}

const cream = ['#fffdf6', '#f6efe2'];
const water = ['#5fb0f0', '#a9d8ff'];
const flame = ['#ffb800', '#e8432d', '#fffdf6'];
const confetti = ['#e8432d', '#ffb800', '#8a70ff', '#8bd8a6', '#fffdf6'];

export const react: Record<string, (c: Ctx) => Animation> = {
  elephant(c) {
    burst(c, 16, { x: 6.9, y: 1.3, dx: [0.2, 2.2], dy: [1.5, 4.5], fall: 5, colours: water, ms: 900, delay: 350 });
    return move(c, 1500, [[0, 'none'], [0.2, 'rotate(3deg) scaleY(0.95)'], [0.35, 'rotate(-13deg)', 'linear'], [0.7, 'rotate(-13deg) translateY(-0.1em)'], [0.88, 'rotate(2deg) scaleY(0.95)'], [1, 'none']]);
  },
  station(c) {
    shrinkShade(c, 1600);
    return move(c, 1600, [[0, 'none'], [0.5, 'translateY(-1.6em) rotate(200deg)'], [1, 'rotate(360deg)']]);
  },
  truck(c) {
    burst(c, 9, { x: 0.5, y: 0.6, dx: [-3, -0.6], dy: [0.1, 1.4], size: 0.7, colours: cream, delay: 260 });
    return move(c, 1700, [[0, 'none'], [0.12, 'translateX(-0.5em) skewX(5deg)', IN], [0.42, 'translateX(4em) skewX(-7deg)'], [0.52, 'translateX(3.6em) skewX(4deg)'], [0.95, 'translateX(-0.1em)'], [1, 'none']]);
  },
  toaster(c) {
    for (let t = 0; t < 2; t++) {
      const b = document.createElement('b');
      b.style.cssText = `left:${2.3 + t * 2}em;bottom:2.9em`;
      c.fx.prepend(b);
      b.animate(
        [
          { transform: 'translateY(0.6em)', easing: OUT },
          { offset: 0.45, transform: `translateY(-${4.2 + t * 0.6}em) rotate(${t ? 190 : -170}deg)`, easing: IN },
          { offset: 0.85, transform: `translateY(0.6em) rotate(${t ? 360 : -360}deg)` },
          { transform: `translateY(0.6em) rotate(${t ? 360 : -360}deg)` },
        ],
        { duration: 1300, delay: 220 + t * 90, fill: 'both' },
      ).finished.finally(() => b.remove());
    }
    return move(c, 1500, [[0, 'none'], [0.13, 'scale(1.08, 0.82)', OUT], [0.24, 'scale(0.95, 1.12) translateY(-0.4em)'], [0.36, 'scale(1.03, 0.95)'], [0.48, 'none'], [0.86, 'none'], [0.92, 'scale(1.04, 0.93)'], [1, 'none']]);
  },
  liberty(c) {
    shrinkShade(c, 1300, 0.3, 0.6);
    burst(c, 18, { x: 0.5, y: 8.7, dx: [-2.6, 2.6], dy: [-0.4, 1.2], fall: 3, size: 0.26, colours: confetti, round: false, delay: 350, ms: 1000 });
    return move(c, 1300, [[0, 'none'], [0.18, 'scale(1.1, 0.88)', OUT], [0.42, 'translateY(-0.7em) rotate(-9deg)'], [0.58, 'translateY(-0.7em) rotate(9deg)', IN], [0.78, 'scale(1.08, 0.92)'], [1, 'none']]);
  },
  moon(c) {
    shrinkShade(c, 1700, 0.75, 0.9);
    return move(c, 1700, [[0, 'none', IN], [0.16, 'translateY(1.25em) scale(1.2, 0.76)', OUT], [0.36, 'translateY(-3em) rotate(180deg)', IN], [0.56, 'translateY(1.25em) rotate(360deg) scale(1.13, 0.85)', OUT], [0.72, 'translateY(-1em) rotate(360deg)', IN], [0.86, 'translateY(0.9em) rotate(360deg) scale(1.05, 0.94)', OUT], [1, 'rotate(360deg)']]);
  },
  car(c) {
    burst(c, 10, { x: 0.8, y: 0.5, dx: [-3, -0.4], dy: [0.1, 1.2], size: 0.6, colours: cream, delay: 150 });
    return move(c, 1500, [[0, 'none'], [0.14, 'translateX(-0.4em) rotate(2deg)', OUT], [0.4, 'translateX(0.8em) rotate(-19deg)', 'linear'], [0.62, 'translateX(1.6em) rotate(-16deg)', IN], [0.74, 'translateX(1.7em) scaleY(0.92)'], [1, 'none']]);
  },
  liner(c) {
    burst(c, 14, { x: 6.4, y: 0.3, dx: [-6, 6], dy: [0.4, 2], fall: 2.4, colours: water, delay: 500, ms: 1100 });
    c.clip.classList.add('sea');
    c.shade.animate([{}, { offset: 0.3, opacity: 0 }, { offset: 0.8, opacity: 0 }, {}], 2600);
    const a = move(c, 2600, [[0, 'none'], [0.12, 'rotate(-3deg)'], [0.5, 'translateY(5.5em) rotate(17deg)', 'linear'], [0.62, 'translateY(8.6em) rotate(20deg)', OUT], [0.82, 'translateY(-0.7em) rotate(-4deg)'], [0.92, 'translateY(0.15em) rotate(1deg)'], [1, 'none']]);
    a.finished.finally(() => c.clip.classList.remove('sea'));
    return a;
  },
  cow(c) {
    shrinkShade(c, 1300, 0.3, 0.65);
    return move(c, 1300, [[0, 'none'], [0.16, 'scale(1.08, 0.84)', OUT], [0.46, 'translateY(-4em) rotate(-180deg)', IN], [0.74, 'rotate(-360deg)'], [0.82, 'rotate(-360deg) scale(1.08, 0.86)'], [1, 'rotate(-360deg)']]);
  },
  eiffel(c) {
    burst(c, 16, { x: 2.7, y: 9, dx: [-3, 3], dy: [-0.6, 0.6], fall: 3.4, size: 0.24, colours: ['#ffb800', '#fffdf6'], delay: 100, ms: 1200 });
    return move(c, 1700, [[0, 'none'], [0.15, 'skewX(-13deg)'], [0.36, 'skewX(12deg)'], [0.55, 'skewX(-8deg)'], [0.72, 'skewX(5deg)'], [0.86, 'skewX(-2deg)'], [1, 'none']]);
  },
  bus(c) {
    return move(c, 1400, [[0, 'none'], [0.12, 'scale(1.06, 0.88)', OUT], [0.26, 'translateY(-0.9em) rotate(-5deg)', IN], [0.4, 'scale(1.05, 0.9)', OUT], [0.56, 'translateY(-0.9em) rotate(5deg)', IN], [0.7, 'scale(1.05, 0.9)'], [0.84, 'scale(0.98, 1.03)'], [1, 'none']]);
  },
  shuttle(c) {
    shrinkShade(c, 2600, 0.35, 0.85);
    burst(c, 22, { x: 2.9, y: 0.7, dx: [-3.4, 3.4], dy: [-0.3, 0.8], size: 0.8, colours: [...flame, ...cream], delay: 100, ms: 1000 });
    return move(c, 2600, [[0, 'none'], [0.05, 'translateX(-0.08em)'], [0.1, 'translateX(0.08em)'], [0.15, 'translateX(-0.08em)'], [0.2, 'none', IN], [0.45, 'translateY(-12.5em)', 'linear'], [0.55, 'translateY(-12.5em)', OUT], [0.88, 'translateY(-0.2em)'], [0.93, 'scale(1.06, 0.94)'], [1, 'none']]);
  },
  a380(c) {
    shrinkShade(c, 1900);
    return move(c, 1900, [[0, 'none'], [0.12, 'translateX(-0.4em)', IN], [0.35, 'translate(1.4em, -2.4em) rotate(-90deg)', 'linear'], [0.5, 'translate(0, -3.6em) rotate(-180deg)', 'linear'], [0.65, 'translate(-1.4em, -2.4em) rotate(-270deg)', OUT], [0.92, 'translateY(0.1em) rotate(-360deg)'], [1, 'rotate(-360deg)']]);
  },
};

/** The bubble's pop, as on the site */
export const bubbleFrames: Keyframe[] = [
  { opacity: 0, transform: 'translateX(-50%) scale(0.3) rotate(-14deg)' },
  { offset: 0.14, opacity: 1, transform: 'translateX(-50%) scale(1.12) rotate(-5deg)' },
  { offset: 0.22, opacity: 1, transform: 'translateX(-50%) rotate(-5deg)' },
  { offset: 0.85, opacity: 1, transform: 'translateX(-50%) rotate(-5deg)' },
  { opacity: 0, transform: 'translateX(-50%) scale(0.6) rotate(-5deg)' },
];
