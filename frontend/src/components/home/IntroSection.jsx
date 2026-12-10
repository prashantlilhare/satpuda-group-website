import { useRef } from "react";
import { useInView } from "motion/react";
import { Eyebrow, Figure, ReadMore, Reveal, SplitText, TextLink } from "../ui/Primitives";
import { campusImages } from "../../data/about";
import { site } from "../../data/site";
import { values } from "../../data/about";
import { stagger } from "../ui/stagger";

export function IntroSection() {
  const tickerRef = useRef(null);
  const tickerOnScreen = useInView(tickerRef);

  return (
    <section className="section bg-paper pb-0">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14 xl:gap-20">
          {/* ---------- copy ---------- */}
          <div className="lg:pt-6">
            <Reveal>
              <Eyebrow>About Satpuda Group</Eyebrow>
            </Reveal>

            <Reveal delay={stagger(1)}>
              <SplitText as="h2" className="t-h2 mt-3 block text-ink">
                Four institutions, one campus.
              </SplitText>
            </Reveal>

            <Reveal delay={stagger(2)}>
              <ReadMore lines={6} className="mt-4">
              <div className="space-y-4 text-[0.9375rem] leading-[1.65] text-ink-soft sm:text-[1rem]">
                <p>
                  Run by <strong className="font-semibold text-ink">{site.trust}</strong>, Satpuda
                  Group began in Balaghat in 1999 with an ITI so students would not have to leave
                  the district for career-ready training.
                </p>
                <p>
                  Today the Manjhapur campus spans CBSE schooling (est. 2009), AICTE/RGPV
                  engineering &amp; polytechnic, and teacher education — from Class 1 to a B.Tech or
                  trade certificate.
                </p>
              </div>
              </ReadMore>
            </Reveal>

            <Reveal delay={stagger(3)}>
              <div className="mt-6 border-l-2 border-ember-500 pl-5">
                <p className="motto text-[1.25rem] leading-snug text-royal-700 sm:text-[1.45rem]">
                  {site.motto}
                </p>
                <p className="mt-1.5 text-sm text-ink-mute">
                  <em>{site.mottoTranslit}</em> — “{site.mottoMeaning}”.
                </p>
              </div>
            </Reveal>

            <Reveal delay={stagger(4)}>
              <p className="mt-6">
                <TextLink to="/about">Read the full story of the group</TextLink>
              </p>
            </Reveal>
          </div>

          {/* ---------- offset image pair ----------
              The inset classroom photo hangs 2.5–3.5rem below the column, so
              the column reserves that much bottom padding. Without it the
              overhang ate into the section's own bottom padding and this
              section closed tighter than every other one on the page — and on
              mobile, where this column is last, it very nearly touched the
              values ticker below. */}
          <div className="relative pb-10 sm:pb-14">
            <Reveal className="group">
              <Figure
                mask
                src={campusImages.campusFront}
                alt="The Satpuda College of Engineering & Polytechnic building and its front approach"
                ratio="4 / 5"
                position="50% 60%"
              />
            </Reveal>

            <Reveal
              delay={stagger(3)}
              className="group absolute -bottom-10 -left-3 w-[52%] border-[6px] border-paper sm:-bottom-14 sm:-left-6 sm:w-[54%] lg:-left-10"
            >
              <Figure
                src={campusImages.classroom}
                alt="Students at work in a Satpuda classroom"
                ratio="4 / 3"
              />
            </Reveal>

            {/* est. badge */}
            <Reveal
              delay={stagger(4)}
              className="absolute -right-2 top-8 bg-royal-600 px-5 py-4 text-white sm:-right-6 sm:px-6 sm:py-5"
            >
              <div className="float-soft">
                <p className="font-display text-[1.75rem] leading-none font-semibold sm:text-[2rem]">
                  1999
                </p>
                <p className="mt-2 text-[0.625rem] font-semibold uppercase tracking-[0.15em] text-ember-300">
                  Educating in Balaghat
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* ---------- values ticker ----------
          `section-body` rather than the old mt-24/sm:mt-32. Those stacked on
          top of the section's own bottom padding, so on a wide screen roughly
          14rem of empty paper separated the ticker from the section below it —
          the single largest dead space on the homepage. */}
      <div
        ref={tickerRef}
        data-paused={!tickerOnScreen || undefined}
        className="section-body overflow-hidden border-y border-stone-line py-3.5"
      >
        <div className="marquee-track flex w-max items-center gap-10 sm:gap-14">
          {[...values, ...values].map((v, i) => (
            <span key={`${v.title}-${i}`} className="flex shrink-0 items-center gap-10 sm:gap-14">
              <span className="font-display text-[1.125rem] font-semibold tracking-[-0.015em] text-royal-700 sm:text-xl">
                {v.title}
              </span>
              <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-ember-500" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
