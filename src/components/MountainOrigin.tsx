import { useEffect, useRef } from "react";

import mountainAsset from "@/assets/rhodiola-altai-mountains.png.asset.json";

const ALTITUDE = 3000;
const TICKS = [3000, 2000, 1000, 0];
// Italian thousands dot, written by hand: toLocaleString leaves four-digit numbers ungrouped.
const fmt = (n: number) =>
  n >= 1000 ? `${Math.floor(n / 1000)}.${String(n % 1000).padStart(3, "0")}` : String(n);

/**
 * The origin chapter: the mountain photo stays pinned and slowly pulls back while the
 * altitude climbs to 3.000 m with the scroll.
 */
export function MountainOrigin() {
  const section = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const update = () => {
      const el = section.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 as the section enters from below, 1 when its pinned part lets go.
      const p = Math.min(1, Math.max(0, (vh - rect.top) / rect.height));
      // The climb finishes a little before the end so the final figure can be read.
      const c = Math.min(1, Math.max(0, (p - 0.42) / 0.4));
      const eased = 1 - (1 - c) * (1 - c);
      el.style.setProperty("--p", p.toFixed(4));
      el.style.setProperty("--climb", eased.toFixed(4));
      if (counter.current) counter.current.textContent = fmt(Math.round(eased * ALTITUDE));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section
      id="pianta"
      ref={section}
      className="relative z-10 h-[220vh] bg-emerald-deep text-cream"
      style={{ "--p": 1, "--climb": 1 } as React.CSSProperties}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <img
          src={mountainAsset.url}
          alt="Rhodiola rosea in fiore tra le rocce, con le cime delle montagne sullo sfondo"
          width={1264}
          height={848}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{
            transform:
              "scale(calc(1.35 - 0.3 * var(--p))) translateY(calc((0.5 - var(--p)) * 8%))",
          }}
        />
        <div className="absolute inset-0 bg-linear-to-r from-emerald-deep/90 via-emerald-deep/55 to-emerald-deep/10" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-emerald-deep/80 to-transparent" />

        <div className="relative mx-auto grid h-full max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-6 px-5 pt-16 md:px-12">
          <div className="max-w-xl">
            <p className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-gold">
              <span className="h-px w-8 bg-gold" />
              L’origine
            </p>
            <p className="font-display text-7xl font-semibold leading-none md:text-9xl">
              <span ref={counter}>{fmt(ALTITUDE)}</span>
              <span className="ml-2 text-4xl text-gold md:text-6xl">m</span>
            </p>
            <h2 className="mt-4 text-3xl leading-none md:text-5xl">
              Dai monti Altai, oltre i tremila metri
            </h2>
            <p className="mt-6 text-base leading-relaxed text-cream/85 md:text-lg">
              La nostra Rhodiola rosea arriva dai monti Altai, nel cuore dell’Asia, dove cresce a
              più di 3.000 metri di quota. Lassù, tra gelo, vento e roccia, la chiamano radice
              d’oro.
            </p>
            <ul className="mt-8 grid grid-cols-3 gap-4 border-t border-cream/20 pt-6">
              {[
                ["Famiglia", "Crassulacee"],
                ["Parte usata", "Radice"],
                ["Fioritura", "Fiori gialli"],
              ].map(([label, value]) => (
                <li key={label}>
                  <span className="block text-[0.65rem] font-bold uppercase tracking-[0.18em] text-gold">
                    {label}
                  </span>
                  <span className="mt-1 block font-display text-lg md:text-2xl">{value}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Altitude scale: the gold marker climbs with the scroll. */}
          <div className="relative h-[55vh] w-14 shrink-0 md:w-20" aria-hidden="true">
            <div className="absolute inset-y-0 right-0 w-px bg-cream/40" />
            {TICKS.map((t) => (
              <div
                key={t}
                className="absolute right-0 flex translate-y-1/2 items-center gap-2 text-[0.65rem] font-bold tracking-[0.12em] text-cream/75"
                style={{ bottom: `${(t / ALTITUDE) * 100}%` }}
              >
                {fmt(t)}
                <span className="h-px w-3 bg-cream/60" />
              </div>
            ))}
            <div
              className="absolute -right-[5px] h-[11px] w-[11px] translate-y-1/2 rotate-45 bg-gold"
              style={{ bottom: "calc(var(--climb) * 100%)" }}
            />
            <div
              className="absolute bottom-0 right-0 w-px bg-gold"
              style={{ height: "calc(var(--climb) * 100%)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
