import { useEffect, useState } from "react";
import "./PaletteSwitch.css";

/** Preview builds only (VITE_HERO_SWITCH=1): try the site in each colour palette. */
const palettes = [
  { id: "oat", label: "Oat (current)", swatch: ["#f3eee6", "#111111"] },
  { id: "cobalt", label: "Cobalt", swatch: ["#eceff2", "#3747ae"] },
  { id: "royal", label: "Royal & cream", swatch: ["#f8f3f0", "#014baa"] },
  { id: "ocean", label: "Ocean & ivory", swatch: ["#fffef9", "#0b5497"] },
  { id: "deepsea", label: "Deep sea", swatch: ["#ede6e6", "#156874"] },
  { id: "milksea", label: "Sea & milk", swatch: ["#f8f7ff", "#27187f"] },
];

export default function PaletteSwitch() {
  const [palette, setPalette] = useState(() => document.documentElement.dataset.palette ?? "oat");
  useEffect(() => {
    if (palette === "oat") delete document.documentElement.dataset.palette;
    else document.documentElement.dataset.palette = palette;
  }, [palette]);
  return (
    <div className="palette-switch" role="group" aria-label="Colour palette">
      {palettes.map((p) => (
        <button
          key={p.id}
          type="button"
          aria-pressed={palette === p.id}
          onClick={() => setPalette(p.id)}
          title={p.label}
        >
          <span
            className="palette-switch__swatch"
            style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1]} 50%)` }}
          />
          <span className="palette-switch__label">{p.label}</span>
        </button>
      ))}
    </div>
  );
}
