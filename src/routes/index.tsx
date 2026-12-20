import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, type ReactNode } from "react";

import stillLifeAsset from "@/assets/rhodiola-rosea-still-life.png.asset.json";
import { BrandMark } from "@/components/BrandMark";
import { MountainOrigin } from "@/components/MountainOrigin";

const JarScene = lazy(() => import("@/components/JarScene"));

// No og:image here: the page's images are served from relative URLs, so hosting supplies the preview.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rhodiola Rosea Premium — Erboristeria L'Erbario" },
      {
        name: "description",
        content:
          "Rhodiola Rosea Premium di Erboristeria L'Erbario: estratto secco titolato al 5% in rosavine totali e 1,8% in salidroside, 60 capsule vegetali.",
      },
      { property: "og:title", content: "Rhodiola Rosea Premium — Erboristeria L'Erbario" },
      {
        property: "og:description",
        content:
          "La radice d'oro in capsule vegetali: 250 mg di estratto titolato per capsula, 5% rosavine totali e 1,8% salidroside.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Chapter({
  id,
  side,
  eyebrow,
  children,
}: {
  id?: string;
  side: "left" | "right";
  eyebrow: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="flex min-h-screen items-end px-5 pb-8 pt-24 md:items-center md:px-12 md:pb-0 md:pt-0"
    >
      <div className="mx-auto grid w-full max-w-6xl md:grid-cols-2">
        <div
          className={`rounded-lg border border-border/70 bg-background/85 p-6 backdrop-blur-md md:max-w-md md:rounded-none md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none ${
            side === "right" ? "md:col-start-2 md:justify-self-end" : ""
          }`}
        >
          <p className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-gold-deep">
            <span className="h-px w-8 bg-gold-deep" />
            {eyebrow}
          </p>
          {children}
        </div>
      </div>
    </section>
  );
}

function Index() {
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef(0);

  useEffect(() => {
    const update = () => {
      const el = stage.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      progress.current = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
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
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 md:px-12">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <BrandMark className="h-7 shrink-0 text-gold-deep" />
            <span className="min-w-0 leading-none">
              <span className="block text-[0.6rem] font-bold uppercase tracking-[0.3em] text-muted-foreground">
                Erboristeria
              </span>
              <span className="block truncate font-display text-xl font-semibold tracking-wide">
                L’ERBARIO
              </span>
            </span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-semibold sm:flex">
            <a href="#rodiola" className="transition-colors hover:text-gold-deep">
              La rodiola
            </a>
            <a href="#pianta" className="transition-colors hover:text-gold-deep">
              L’origine
            </a>
            <a href="#prodotto" className="transition-colors hover:text-gold-deep">
              Scheda prodotto
            </a>
            <a href="#storia" className="transition-colors hover:text-gold-deep">
              La nostra storia
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        <div ref={stage} className="relative">
          <div className="pointer-events-none sticky top-0 h-screen overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,var(--card),transparent_60%)]" />
            <ClientOnly fallback={null}>
              <Suspense fallback={null}>
                <JarScene progress={progress} />
              </Suspense>
            </ClientOnly>
          </div>

          <div className="relative -mt-[100vh]">
            <Chapter side="left" eyebrow="Integratore alimentare">
              <h1 className="text-5xl leading-[0.95] md:text-7xl">
                La radice d’oro, <em className="font-medium text-gold-deep">in una capsula.</em>
              </h1>
              <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
                Rhodiola Rosea Premium: estratto secco titolato al 5% in rosavine totali e
                all’1,8% in salidroside.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#rodiola"
                  className="inline-flex h-12 items-center rounded-sm bg-primary px-6 text-sm font-bold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-emerald-deep"
                >
                  Scopri la rodiola
                </a>
                <a
                  href="#prodotto"
                  className="inline-flex h-12 items-center rounded-sm border border-primary px-6 text-sm font-bold uppercase tracking-[0.14em] transition-colors hover:bg-secondary"
                >
                  Scheda prodotto
                </a>
              </div>
            </Chapter>

            <Chapter id="rodiola" side="right" eyebrow="Tonico-adattogeno">
              <h2 className="text-4xl leading-none md:text-6xl">Quando le giornate chiedono di più</h2>
              <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
                La radice di Rhodiola rosea è un tonico-adattogeno: utile in caso di stanchezza
                fisica e mentale e per il normale tono dell’umore.
              </p>
            </Chapter>

            <Chapter side="left" eyebrow="Titolazione">
              <h2 className="text-4xl leading-none md:text-6xl">Un estratto, due principi misurati</h2>
              <dl className="mt-8 divide-y divide-border border-y border-border">
                {[
                  ["5%", "Rosavine totali"],
                  ["1,8%", "Salidroside"],
                  ["250 mg", "Estratto per capsula"],
                ].map(([value, label]) => (
                  <div key={label} className="flex items-baseline justify-between gap-6 py-3">
                    <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
                    <dd className="font-display text-3xl font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </Chapter>

            <Chapter side="right" eyebrow="Formato">
              <h2 className="text-4xl leading-none md:text-6xl">60 capsule vegetali</h2>
              <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
                Sessanta capsule di origine vegetale, senza gelatina animale, in un flacone
                richiudibile dal tappo dorato.
              </p>
            </Chapter>
          </div>
        </div>

        <MountainOrigin />

        <section id="prodotto" className="relative z-10 bg-card">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-2 md:items-center md:gap-20 md:px-12 md:py-32">
            <div>
              <p className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-gold-deep">
                <span className="h-px w-8 bg-gold-deep" />
                Scheda prodotto
              </p>
              <h2 className="text-4xl leading-none md:text-6xl">Rhodiola Rosea Premium</h2>
              <dl className="mt-8 divide-y divide-border border-y border-border text-sm">
                {[
                  ["Pianta", "Rhodiola rosea L., radice"],
                  ["Estratto per capsula", "250 mg"],
                  ["Rosavine totali", "5%"],
                  ["Salidroside", "1,8%"],
                  ["Contenuto", "60 capsule vegetali"],
                  ["Tipologia", "Integratore alimentare"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-6 py-3">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="text-right font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
                Gli integratori alimentari non vanno intesi come sostituti di una dieta varia ed
                equilibrata e di uno stile di vita sano. Non superare la dose giornaliera
                consigliata. Tenere fuori dalla portata dei bambini al di sotto dei tre anni.
              </p>
            </div>
            <img
              src={stillLifeAsset.url}
              alt="Astuccio verde menta e flacone verde scuro di Rhodiola Rosea Premium tra felci, fiori e lastre di vetro"
              width={1024}
              height={1536}
              loading="lazy"
              className="aspect-[2/3] w-full rounded-lg object-cover"
            />
          </div>
        </section>

        <section id="storia" className="relative z-10 bg-background">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[auto_minmax(0,1fr)] md:gap-20 md:px-12 md:py-32">
            <div>
              <p className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-gold-deep">
                <span className="h-px w-8 bg-gold-deep" />
                La nostra storia
              </p>
              <p className="font-display text-[7rem] leading-none lining-nums text-emerald-deep md:text-[12rem]">
                1993
              </p>
              <p className="mt-4 text-sm text-muted-foreground">Un negozio vero, da allora.</p>
            </div>
            <div className="min-w-0 md:pt-10">
              <h2 className="text-4xl leading-none md:text-6xl">
                Cambiano le generazioni, l’animo resta uguale
              </h2>
              <div className="mt-8 max-w-xl space-y-4 leading-relaxed text-muted-foreground">
                <p>
                  Prima di essere un sito, L’Erbario è un negozio: una porta che si apre, un banco,
                  qualcuno che ti ascolta. Siamo a Piamborno, in Valle Camonica, dal 1993.
                </p>
                <p>
                  In questi anni il negozio è passato di mano, da una generazione all’altra. Sono
                  cambiati i volti dietro al banco, non il modo di lavorare: ascoltare prima di
                  consigliare, e scegliere ogni prodotto come lo sceglieremmo per noi.
                </p>
                <p>
                  Quello che trovi qui online è lo stesso che trovi sui nostri scaffali. Se passi in
                  valle, vieni a trovarci.
                </p>
              </div>
              <dl className="mt-10 grid gap-6 border-t border-border pt-8 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.18em] text-gold-deep">
                    Dove siamo
                  </dt>
                  <dd className="mt-2 leading-relaxed">
                    Via Nazionale 160
                    <br />
                    25052 Piamborno (BS)
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.18em] text-gold-deep">
                    Orari
                  </dt>
                  <dd className="mt-2 leading-relaxed">
                    Lunedì 15–19
                    <br />
                    Mar–Sab 9–12 e 15–19
                    <br />
                    Domenica chiuso
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.18em] text-gold-deep">
                    Telefono
                  </dt>
                  <dd className="mt-2">
                    <a href="tel:+390364361111" className="underline-offset-4 hover:underline">
                      0364 361111
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 bg-emerald-deep text-cream">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-12 text-center md:px-12">
          <BrandMark className="h-10 text-gold" />
          <p className="font-display text-2xl tracking-wide">ERBORISTERIA L’ERBARIO</p>
          <p className="text-xs text-cream/60">Integratori alimentari dalla tradizione erboristica.</p>
          <p className="text-xs text-cream/60">
            Erboristeria L’Erbario di Morandini Fabrizia · Piamborno (BS) · dal 1993
          </p>
        </div>
      </footer>
    </div>
  );
}
