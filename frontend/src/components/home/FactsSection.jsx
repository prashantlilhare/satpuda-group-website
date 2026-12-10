import { Eyebrow, Reveal, SplitText } from "../ui/Primitives";
import { GrowthTimeline } from "./GrowthTimeline";
import { stagger } from "../ui/stagger";

export function FactsSection() {
  return (
      <section className="section-tight on-dark bg-royal-900 text-white">
        <div className="shell">
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.2fr] lg:gap-12">
            {/* ---------- the journey, in brief ---------- */}
            <div className="lg:sticky-aside">
              <Reveal>
                <Eyebrow>Our journey</Eyebrow>
              </Reveal>
              <Reveal delay={stagger(1)}>
                <SplitText as="h2" className="t-h2 mt-3 block max-w-md text-white">
                  One ITI to twelve locations.
                </SplitText>
              </Reveal>
              <Reveal delay={stagger(2)}>
                <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-white/70">
                  Founded in 1998 by educationists and industrialists to bring vocational and
                  technical training across MP. The first ITI opened in 1999.
                </p>
              </Reveal>
              <Reveal delay={stagger(3)}>
                <p className="mt-4 text-[0.8125rem] text-white/45">
                  Society with all-India jurisdiction · Reg. No. JBP-4033
                </p>
              </Reveal>
            </div>

            {/* ---------- milestones ---------- */}
            <div className="lg:border-l lg:border-white/12 lg:pl-10">
              <GrowthTimeline />
            </div>
          </div>
        </div>
      </section>
  );
}
