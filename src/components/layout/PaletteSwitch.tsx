import { useEffect, useState } from "react";
import "./PaletteSwitch.css";

/** Preview builds only (VITE_HERO_SWITCH=1): try the site in each colour palette. */
const palettes = [
  { id: "oat", label: "Oat", swatch: ["#f3eee6", "#111111"] },
  { id: "sage", label: "Sage", swatch: ["#ecefe8", "#1f2b25"] },
  { id: "mist", label: "Mist", swatch: ["#edf0f3", "#1a2433"] },
  { id: "navy", label: "Linen & navy", swatch: ["#f5f3ee", "#17223b"] },
  { id: "indigo", label: "Indigo", swatch: ["#f7f7f7", "#453e84"] },
  { id: "cobalt", label: "Cobalt", swatch: ["#eceff2", "#3747ae"] },
  { id: "dusk", label: "Dusk", swatch: ["#1d1e20", "#e8e4dc"] },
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
