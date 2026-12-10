import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Eyebrow, Reveal, SplitText } from "../ui/Primitives";
import { PlacementRow } from "../shared/PlacementMarquee";
import { groupAchievements } from "../../data/achievements";
import { placedStudents } from "../../data/placements";
import { stagger } from "../ui/stagger";

/* A strong ease-out: the movement lands at once and then settles. */
const EASE_OUT = [0.23, 1, 0.32, 1];
const STEP = 0.06;

/**
 * What the group's students go on to do, early on the homepage: one
 * headline from each institution, each linking to the page that shows the
 * rest, then a row of placed engineering students drifting past with their
 * packages.
 *
 * Plays immediately on page open so the band right below the hero never
 * sits hidden waiting for a deep scroll.
 */
export function AchievementsSection() {
  const rowRef = useRef(null);
  const rowOnScreen = useInView(rowRef);
  const still = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  /* Under reduced motion nothing waits. */
  const on = mounted || still;

  return (
    <section className="section-tight on-dark overflow-x-clip bg-royal-950 text-white">
      <div className="shell">
        <div className="max-w-xl">
          <Reveal immediate>
            <Eyebrow>Achievements</Eyebrow>
          </Reveal>
          <Reveal immediate delay={stagger(1)}>
            <SplitText as="h2" immediate className="t-h2 mt-3 block text-white">
              What our students achieve.
            </SplitText>
          </Reveal>
          <Reveal immediate delay={stagger(2)}>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-white/70">
              Placements, board results and selections across all four institutions.
            </p>
          </Reveal>
        </div>

        <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-7 sm:mt-8 sm:gap-x-8 lg:grid-cols-4">
          {groupAchievements.map((a, i) => (
            <motion.li
              key={a.label}
              initial={{ opacity: 0, transform: still ? "none" : "translateY(8px)" }}
              animate={on ? { opacity: 1, transform: "translateY(0px)" } : undefined}
              transition={{ duration: still ? 0.2 : 0.45, delay: still ? 0 : 0.15 + i * STEP, ease: EASE_OUT }}
            >
              <Link to={a.to} className="group block border-t border-white/15 pt-4 outline-none">
                <p className="flex items-center justify-between text-[0.75rem] font-semibold uppercase tracking-[0.13em] text-ember-300">
                  {a.institution}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 text-white/40 transition-[transform,color] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white group-focus-visible:text-white"
                    strokeWidth={1.8}
                  />
                </p>
                <p className="mt-3 font-display text-[clamp(1.75rem,3.8vw,2.75rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums text-white">
                  {a.value}
                  {a.unit && <span className="ml-1 text-[0.42em] tracking-normal text-ember-300">{a.unit}</span>}
                </p>
                <p className="mt-2.5 text-[0.875rem] font-medium text-white/85">{a.label}</p>
                <p className="mt-0.5 text-[0.75rem] text-white/50">{a.who}</p>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>

      {/* placed students, the full width of the window */}
      <div ref={rowRef} className="mt-10 lg:mt-12">
        <PlacementRow items={placedStudents} paused={!rowOnScreen} dark />
      </div>

      <div className="shell mt-6 flex flex-wrap items-center justify-between gap-4 text-[0.8125rem] text-white/55">
        <p>Engineering & Polytechnic placements — company and package on each card.</p>
        <Link
          to="/institutes/btech-polytechnic"
          className="font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors duration-200 hover:decoration-white"
        >
          See all placements
        </Link>
      </div>
    </section>
  );
}
