import Image from "next/image";
import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import Wordmark from "@/components/Wordmark";
import PathwayCards from "@/components/PathwayCards";
import { SITE } from "@/lib/site";

type Photo = { src: string; alt: string; pos: string; cls: string; sizes: string };

// Phone: 2 columns. Laptop: 12 columns, rows of 520px and 560px.
const PHOTOS: Photo[] = [
  // Row 1
  { src: "/photos/neon-wall-wide.jpg", alt: "The neon reformed. sign on the slatted wall during a class", pos: "50% 45%", cls: "col-span-2 aspect-[16/10] md:col-span-8 md:aspect-auto md:h-[520px]", sizes: "(min-width: 768px) 66vw, 100vw" },
  { src: "/photos/class-lunge.jpg", alt: "A class lunging on a row of reformers by the studio windows", pos: "45% 50%", cls: "aspect-[3/4] md:col-span-4 md:aspect-auto md:h-[520px]", sizes: "(min-width: 768px) 33vw, 50vw" },
  // Row 2
  { src: "/photos/seated-reformer.jpg", alt: "A client sitting on the end of a reformer, the neon sign behind", pos: "50% 38%", cls: "aspect-[3/4] md:col-span-5 md:aspect-auto md:h-[560px]", sizes: "(min-width: 768px) 42vw, 50vw" },
  { src: "/photos/basket-overhead.jpg", alt: "A basket of Pilates rings and balls on a box, seen from above", pos: "50% 55%", cls: "aspect-[3/4] md:col-span-4 md:aspect-auto md:h-[560px]", sizes: "(min-width: 768px) 33vw, 50vw" },
  { src: "/photos/springs.jpg", alt: "A hand changing the springs on a reformer", pos: "50% 45%", cls: "aspect-[3/4] md:col-span-3 md:aspect-auto md:h-[560px]", sizes: "(min-width: 768px) 25vw, 50vw" },
];

// Donegal Town. Laptop rows of 620px and 520px.
const DONEGAL: Photo[] = [
  // Row 1
  { src: "/photos/donegal-studio.jpg", alt: "The Donegal Town studio: reformers under the skylights and the neon sign on the slatted wall", pos: "60% 55%", cls: "col-span-2 aspect-[4/5] md:col-span-5 md:aspect-auto md:h-[620px]", sizes: "(min-width: 768px) 42vw, 100vw" },
  { src: "/photos/donegal-hands-on.jpg", alt: "A teacher adjusting a client's arms during a class", pos: "55% 55%", cls: "aspect-[3/4] md:col-span-4 md:aspect-auto md:h-[620px]", sizes: "(min-width: 768px) 33vw, 50vw" },
  { src: "/photos/donegal-shopfront.jpg", alt: "The studio's front door with the reformed. Pilates logo", pos: "40% 55%", cls: "aspect-[3/4] md:col-span-3 md:aspect-auto md:h-[620px]", sizes: "(min-width: 768px) 25vw, 50vw" },
  // Row 2
  { src: "/photos/donegal-assist.jpg", alt: "A teacher guiding a client's legs on the reformer", pos: "50% 55%", cls: "aspect-[3/4] md:col-span-4 md:aspect-auto md:h-[520px]", sizes: "(min-width: 768px) 33vw, 50vw" },
  { src: "/photos/donegal-reformer.jpg", alt: "A client kneeling on a reformer, holding the straps", pos: "50% 50%", cls: "aspect-[3/4] md:col-span-4 md:aspect-auto md:h-[520px]", sizes: "(min-width: 768px) 33vw, 50vw" },
  { src: "/photos/donegal-cueing.jpg", alt: "A teacher cueing in front of the neon reformed. sign", pos: "60% 40%", cls: "col-span-2 aspect-[4/5] md:col-span-4 md:aspect-auto md:h-[520px]", sizes: "(min-width: 768px) 33vw, 100vw" },
];

const STUDIOS: { name: string; photos: Photo[] }[] = [
  { name: "enniskillen", photos: PHOTOS },
  { name: "donegal town", photos: DONEGAL },
];

const TICKER = ["pilates teacher training", "on the mat", "on the reformer", "spring 2027", ...SITE.towns.map((t) => t.toLowerCase())];

export default function Home() {
  return (
    <>
      {/* The studio's slat wall at night. The sign switches on, then breathes. */}
      <header className="wall relative isolate flex min-h-[max(660px,100svh)] flex-col overflow-hidden text-paper">
        <div aria-hidden className="wall-shade absolute inset-0 -z-10" />
        <div
          aria-hidden
          className="wall-light absolute top-[40%] left-1/2 -z-10 aspect-[2/1] w-[min(1900px,170vw)] -translate-x-1/2 -translate-y-1/2"
        />

        <nav className="px-gutter flex items-center justify-between gap-6 pt-6">
          <span className="hidden font-serif text-[11px] tracking-[0.34em] text-paper/80 uppercase sm:inline">
            {SITE.towns.join(" · ")}
          </span>
          <span className="sm:hidden" />
          <div className="flex items-center gap-5">
          <a
            href="/login"
            className="text-[15px] font-medium text-paper/85 underline decoration-paper/40 underline-offset-[6px] transition-colors hover:text-paper hover:decoration-paper"
          >
            Log in
          </a>
          <a
            href="#waitlist"
            className="inline-flex h-11 items-center rounded-[3px] border border-paper/55 px-5 text-[15px] font-medium transition-colors hover:border-paper hover:bg-paper hover:text-ink"
          >
            Join the waitlist
          </a>
          </div>
        </nav>

        <div className="flex grow flex-col items-center justify-center px-4 pt-8 pb-[clamp(36px,6vw,96px)]" role="img" aria-label="reformed. teacher training">
          <div className="relative" aria-hidden>
            <span className="neon-glow">reformed.</span>
            <span className="neon-tube">reformed.</span>
          </div>
          <span aria-hidden className="neon-sub mt-[clamp(12px,2.6vw,40px)]">teacher training</span>
        </div>

        <div className="px-gutter pb-[clamp(36px,6vw,80px)]">
          <div className="mx-auto grid max-w-[1240px] items-end gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1fr)_auto]">
            <h1 className="font-sans text-[clamp(42px,5.6vw,84px)] leading-[0.92] font-bold tracking-[-0.055em] lowercase">
              pilates teacher <em className="font-serif font-normal tracking-[-0.03em]">training.</em>
            </h1>
            <div className="lg:pb-1">
              <p className="max-w-[30ch] font-serif text-[18px] leading-[1.5] text-paper/85">
                The first intake starts in spring&nbsp;2027.
              </p>
              <a
                href="#waitlist"
                className="mt-6 inline-flex h-[52px] items-center rounded-[3px] bg-paper px-8 text-[16px] font-semibold text-ink transition-[background-color,box-shadow] duration-300 hover:bg-cream hover:shadow-[0_0_28px_rgba(255,214,170,0.55)]"
              >
                Join the waitlist
              </a>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* Running ticker in terracotta. Decorative: every word is elsewhere on the page. */}
        <div aria-hidden className="overflow-hidden bg-terracotta py-[clamp(14px,1.6vw,22px)] text-paper">
          <div className="ticker flex w-max">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {TICKER.map((t, i) => (
                  <span key={i} className="flex items-center">
                    <span
                      className={`px-[0.55em] text-[clamp(26px,3.4vw,50px)] leading-none whitespace-nowrap ${i % 2 ? "font-serif italic" : "font-sans font-bold tracking-[-0.04em]"}`}
                    >
                      {t}
                    </span>
                    <span className="h-[9px] w-[9px] rounded-full bg-paper shadow-[0_0_12px_rgba(255,240,225,0.9)]" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* The pathways: one tall photo each, on a dark ground. */}
        <section className="px-gutter bg-[#16110d] py-[clamp(80px,10vw,150px)] text-paper">
          <div className="mx-auto max-w-[1240px]">
            <div className="mb-[clamp(28px,3.6vw,48px)] flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
              <h2 className="font-sans text-[clamp(40px,5vw,76px)] leading-[0.92] font-bold tracking-[-0.055em] lowercase">
                pick the one <em className="font-serif font-normal tracking-[-0.03em]">for you.</em>
              </h2>
            </div>
            <PathwayCards />
          </div>
        </section>

        {/* A class by the studio windows, drifting as you scroll. */}
        <figure className="drift relative h-[clamp(360px,56vw,820px)] overflow-clip">
          <Image
            src="/photos/class-windows.jpg"
            alt="Two clients kneeling on reformers, pulling the straps, in front of the studio windows"
            fill
            quality={80}
            sizes="100vw"
            className="object-cover object-[50%_58%]"
          />
        </figure>

        {/* Both studios, a gallery each. */}
        <section className="px-gutter py-[clamp(72px,10vw,136px)]">
          <div className="mx-auto max-w-[1240px]">
            <h2 className="font-sans text-[clamp(36px,5vw,72px)] leading-[0.92] font-bold tracking-[-0.055em] lowercase">
              two <em className="font-serif font-normal tracking-[-0.03em]">studios.</em>
            </h2>
            {STUDIOS.map((studio) => (
              <div key={studio.name} className="mt-[clamp(32px,4vw,56px)]">
                <h3 className="mb-4 flex items-center gap-4 font-sans text-[clamp(22px,2.2vw,30px)] font-bold tracking-[-0.04em] lowercase">
                  {studio.name}
                  <span aria-hidden className="h-[2px] w-10 bg-terracotta" />
                </h3>
                <div className="grid grid-cols-2 gap-1.5 md:grid-cols-12">
                  {studio.photos.map((ph) => (
                    <figure key={ph.src} className={`unveil zoom relative overflow-hidden ${ph.cls}`}>
                      <Image
                        src={ph.src}
                        alt={ph.alt}
                        fill
                        quality={80}
                        sizes={ph.sizes}
                        className="object-cover"
                        style={{ objectPosition: ph.pos }}
                      />
                    </figure>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* The waitlist, back on the slat wall, lit like the sign. */}
        <section id="waitlist" className="wall relative isolate overflow-hidden px-gutter py-[clamp(88px,11vw,152px)] text-paper">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[rgb(14_9_6/0.78)]" />
          <div
            aria-hidden
            className="wall-light absolute top-[30%] left-[22%] -z-10 aspect-[2/1] w-[min(1200px,140vw)] -translate-x-1/2 -translate-y-1/2"
          />
          <div className="mx-auto grid max-w-[1240px] gap-x-12 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-serif text-[15px] text-paper/70 italic">Spring 2027</p>
              <h2 className="neon-heading mt-3 text-[clamp(56px,7.4vw,112px)] leading-[0.92] lowercase">
                join the waitlist.
              </h2>
              <p className="mt-8 max-w-[32ch] font-serif text-[18px] leading-[1.5] text-paper/85">
                Be the first to hear about dates, pricing and bookings.
              </p>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <WaitlistForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="px-gutter py-10">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="flex items-end gap-5">
            <Wordmark size="sm" />
            <span className="pb-[1px] font-serif text-[14px] text-mute">{SITE.towns.join(" · ")}</span>
          </div>
          <nav className="flex gap-6 font-serif text-[14px] text-mute">
            {SITE.instagramUrl && (
              <a href={SITE.instagramUrl} className="hover:text-ink" rel="noopener">
                Instagram
              </a>
            )}
            {SITE.contactEmail && (
              <a href={`mailto:${SITE.contactEmail}`} className="hover:text-ink">
                Email
              </a>
            )}
            <Link href="/privacy" className="hover:text-ink">
              Privacy
            </Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
