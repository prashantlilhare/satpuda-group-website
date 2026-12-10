import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Compass } from "lucide-react";
import { Eyebrow } from "../ui/Primitives";
import { leadershipCards } from "../../data/leadership";

export function LeadershipSection() {
  const containerRef = useRef(null);
  const stickyRef = useRef(null);
  const trackRef = useRef(null);
  const mobileTrackRef = useRef(null);

  const barRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const onScreen = useInView(containerRef);
  const still = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const pinnedDesktop = isDesktop && !still;

  // Responsive desktop detection
  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Keep the track in sync with scroll without a second easing loop, and only
  // observe scroll while the pinned section is visible.
  useEffect(() => {
    if (!pinnedDesktop || !onScreen) return;
    let frame = 0;
    let target = 0;

    const measure = () => {
      const container = containerRef.current;
      const sticky = stickyRef.current;
      if (!container || !sticky) return;

      const totalTravel = container.offsetHeight - sticky.offsetHeight;
      if (totalTravel <= 0) return;

      const scrolled = -container.getBoundingClientRect().top;
      target = Math.max(0, Math.min(1, scrolled / totalTravel));
    };

    const update = () => {
      frame = 0;
      measure();
      const track = trackRef.current;
      if (track) {
        const maxTranslate = Math.max(0, track.scrollWidth - window.innerWidth + 96);
        track.style.transform = `translate3d(${-target * maxTranslate}px, 0, 0)`;
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${Math.max(0.08, target)})`;
      }
      const nextIndex = Math.min(
        leadershipCards.length - 1,
        Math.floor(target * leadershipCards.length + 0.15),
      );
      setActiveIndex((current) => current === nextIndex ? current : nextIndex);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pinnedDesktop, onScreen]);

  // Mobile autoplay: the cards step on their own every 1.5s, so the section
  // reads as a moving carousel without a swipe. Any touch on the track parks
  // it for a few seconds so a deliberate swipe is not fought by the timer,
  // and reduced-motion users get a static track with the arrows only.
  const [mobilePaused, setMobilePaused] = useState(false);
  const resumeTimer = useRef(null);

  const holdAutoplay = () => {
    clearTimeout(resumeTimer.current);
    setMobilePaused(true);
    resumeTimer.current = setTimeout(() => setMobilePaused(false), 5000);
  };

  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  useEffect(() => {
    // Only while the section is on screen — off it, each step would still
    // fire a smooth scroll and a re-render for nobody to see.
    if (pinnedDesktop || mobilePaused || !onScreen || still) return;

    const timer = setTimeout(() => {
      const el = mobileTrackRef.current;
      if (!el) return;
      const nextIdx = (activeIndex + 1) % leadershipCards.length;
      const cardWidth = el.scrollWidth / leadershipCards.length;
      el.scrollTo({ left: nextIdx * cardWidth, behavior: "smooth" });
    }, 1500);

    return () => clearTimeout(timer);
  }, [pinnedDesktop, mobilePaused, activeIndex, onScreen, still]);

  // Mobile horizontal scroll tracking
  const handleMobileScroll = () => {
    const el = mobileTrackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) return;
    const ratio = Math.max(0, Math.min(1, el.scrollLeft / max));
    const idx = Math.min(
      leadershipCards.length - 1,
      Math.round(ratio * (leadershipCards.length - 1))
    );
    setActiveIndex(idx);
  };

  // Click to jump to specific card
  const scrollToCard = (index) => {
    const behavior = still ? "auto" : "smooth";
    if (pinnedDesktop) {
      const container = containerRef.current;
      const sticky = stickyRef.current;
      if (!container || !sticky) return;
      const totalTravel = container.offsetHeight - sticky.offsetHeight;
      const targetProgress = index / (leadershipCards.length - 1);
      const containerTop =
        container.getBoundingClientRect().top + window.scrollY;
      const targetY = containerTop + targetProgress * totalTravel;
      window.scrollTo({ top: targetY, behavior });
    } else {
      const el = mobileTrackRef.current;
      if (!el) return;
      const cardWidth = el.scrollWidth / leadershipCards.length;
      el.scrollTo({ left: index * cardWidth, behavior });
    }
  };

  const handleNext = () => {
    const nextIdx = Math.min(leadershipCards.length - 1, activeIndex + 1);
    scrollToCard(nextIdx);
  };

  const handlePrev = () => {
    const prevIdx = Math.max(0, activeIndex - 1);
    scrollToCard(prevIdx);
  };

  return (
    <section
      ref={containerRef}
      className="relative bg-paper-dim text-ink"
      style={
        pinnedDesktop
          ? { height: `${(leadershipCards.length - 1) * 45 + 115}vh` }
          : undefined
      }
    >
      {pinnedDesktop ? (
        /* ================= DESKTOP PINNED HORIZONTAL VIEW ================= */
        <div
          ref={stickyRef}
          className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between py-8 lg:py-10 bg-paper-dim"
        >
          {/* Header Row */}
          <div className="shell w-full shrink-0">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-stone-line pb-4">
              <div>
                <Eyebrow>Leadership</Eyebrow>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
                  The people accountable.
                </h2>
                <p className="mt-1.5 max-w-xl text-sm text-ink-mute">
                  The governing board of Satpuda Group and what each member oversees.
                </p>
              </div>

              {/* Scroll indicator hint */}
              <div className="hidden lg:flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.13em] text-royal-700 bg-white border border-stone-line rounded-full px-4 py-2 shadow-xs">
                <Compass className="h-4 w-4 text-ember-600 animate-spin [animation-duration:9s]" />
                <span>Scroll down to explore</span>
              </div>
            </div>
          </div>

          {/* Cards Track */}
          <div className="relative w-full overflow-hidden my-auto py-2">
            <div
              ref={trackRef}
              className="flex gap-6 pl-8 sm:pl-16 lg:pl-20 pr-20 will-change-transform"
            >
              {leadershipCards.map((card, i) => (
                <article
                  key={card.id}
                  className={`group relative flex flex-col justify-between rounded-2xl border bg-white p-5 lg:p-6 shadow-xs transition-all duration-300 shrink-0 w-[360px] sm:w-[420px] lg:w-[460px] xl:w-[490px] min-h-[290px] ${
                    i === activeIndex
                      ? "border-ember-500/40 shadow-md ring-1 ring-ember-500/20"
                      : "border-stone-line hover:border-stone-line/80 hover:shadow-sm"
                  }`}
                >
                  {/* Subtle watermark */}
                  <span className="pointer-events-none absolute right-5 bottom-3 select-none font-display text-6xl lg:text-7xl font-black text-stone-100/90">
                    {card.num}
                  </span>

                  {/* Top Badge & Number */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 rounded-full border border-ember-200 bg-ember-50/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-ember-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-ember-500" />
                      {card.category}
                    </span>
                    <span className="font-display text-xs font-semibold tracking-wider text-ink-mute">
                      MEMBER #{card.num}
                    </span>
                  </div>

                  {/* Main Content: Two Columns */}
                  <div className="relative z-10 mt-4 flex flex-col sm:flex-row gap-5 items-start">
                    {/* Leader Portrait container */}
                    {/* <div className="relative h-48 w-36 sm:h-56 sm:w-44 lg:h-60 lg:w-48 shrink-0 overflow-hidden rounded-xl border border-stone-line bg-royal-900/5 shadow-xs">
                      {card.portrait ? (
                        <img
                          src={card.portrait}
                          alt={card.portraitAlt}
                          className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-royal-100 text-2xl font-bold text-royal-700">
                          {card.initials}
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-2 text-center">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-white">
                          {card.initials}
                        </span>
                      </div>
                    </div> */}

                    {/* Details Column */}
                    <div className="min-w-0 flex-1">
                      <blockquote>
                        <p className="font-display text-[1rem] sm:text-[1.125rem] leading-[1.35] tracking-[-0.018em] text-ink">
                          <span aria-hidden="true" className="text-ember-500">
                            “
                          </span>
                          {card.quote}
                          <span aria-hidden="true" className="text-ember-500">
                            ”
                          </span>
                        </p>
                      </blockquote>

                      <div className="mt-3 border-t border-stone-line pt-3">
                        <h3 className="font-display text-[1.0625rem] font-semibold tracking-[-0.015em] text-ink">
                          {card.name}
                        </h3>
                        <p className="mt-0.5 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-ember-600">
                          {card.role}{" "}
                          <span className="text-stone-300">·</span>{" "}
                          <span className="font-normal normal-case text-ink-mute">
                            {card.institution}
                          </span>
                        </p>
                        <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-ink-mute">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Tags */}
                  <div className="relative z-10 mt-4 border-t border-stone-line pt-3 flex flex-wrap gap-1.5">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-stone-line bg-paper-dim px-2 py-0.5 text-[11px] font-medium text-ink-mute"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Bottom Bar Controls & Progress */}
          <div className="shell w-full shrink-0">
            <div className="flex items-center justify-between border-t border-stone-line pt-4">
              {/* Active Counter */}
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-bold text-ink">
                  {leadershipCards[activeIndex]?.num || "01"}
                </span>
                <span className="text-sm font-semibold text-ink-mute">
                  / {String(leadershipCards.length).padStart(2, "0")}
                </span>
                <span className="hidden sm:inline-block ml-3 text-xs uppercase tracking-widest text-ink-mute">
                  {leadershipCards[activeIndex]?.name}
                </span>
              </div>

              {/* Progress Line */}
              <div className="flex items-center gap-4">
                <div className="relative h-1.5 w-36 sm:w-64 overflow-hidden rounded-full bg-stone-200">
                  <div ref={barRef} className="h-full origin-left bg-ember-500" style={{ transform: "scaleX(0.08)" }} />
                </div>
              </div>

              {/* Navigation Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={activeIndex === 0}
                  aria-label="Previous leadership card"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-line bg-white text-royal-800 transition-all hover:bg-royal-700 hover:text-white hover:border-royal-700 disabled:opacity-30 disabled:pointer-events-none shadow-xs"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={activeIndex === leadershipCards.length - 1}
                  aria-label="Next leadership card"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-line bg-white text-royal-800 transition-all hover:bg-royal-700 hover:text-white hover:border-royal-700 disabled:opacity-30 disabled:pointer-events-none shadow-xs"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ================= MOBILE / TABLET SWIPE VIEW ================= */
        <div className="py-7 sm:py-9 shell">
          <div className="mb-4 sm:mb-5">
            <Eyebrow>Leadership</Eyebrow>
            <h2 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.015em] text-ink sm:text-2xl">
              The people accountable.
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-ink-mute leading-snug">
              Swipe to meet Satpuda Group's governing board.
            </p>
          </div>

          {/* Horizontal swipe track */}
          <div
            ref={mobileTrackRef}
            onScroll={handleMobileScroll}
            onTouchStart={holdAutoplay}
            onTouchMove={holdAutoplay}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2.5 scrollbar-none"
          >
            {leadershipCards.map((card) => (
              <article
                key={card.id}
                className="relative snap-center shrink-0 w-[78vw] max-w-[300px] rounded-xl border border-stone-line bg-white p-3.5 shadow-xs flex flex-col"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="rounded-full border border-ember-200 bg-ember-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ember-600">
                      {card.category}
                    </span>
                    <span className="font-display text-xs font-semibold text-ink-mute">
                      #{card.num}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-sm font-semibold text-ink leading-tight">
                      {card.name}
                    </h3>
                    <p className="text-[11px] font-semibold uppercase text-ember-600 mt-0.5">
                      {card.role}
                    </p>
                    <p className="text-[10px] text-ink-mute leading-tight">
                      {card.institution}
                    </p>
                  </div>

                  <blockquote className="mt-2 border-l-2 border-ember-500 pl-2.5">
                    <p className="line-clamp-3 font-display text-xs italic text-ink leading-snug">
                      “{card.quote}”
                    </p>
                  </blockquote>

                  <p className="mt-2 line-clamp-2 text-[11px] leading-snug text-ink-mute">
                    {card.description}
                  </p>
                </div>

              </article>
            ))}
          </div>

          {/* Mobile bottom controls: back / forward, dots, counter */}
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-stone-line pt-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  holdAutoplay();
                  scrollToCard(
                    (activeIndex - 1 + leadershipCards.length) % leadershipCards.length,
                  );
                }}
                aria-label="Previous leadership card"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone-line bg-white text-royal-800 shadow-xs transition-all active:bg-royal-700 active:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  holdAutoplay();
                  scrollToCard((activeIndex + 1) % leadershipCards.length);
                }}
                aria-label="Next leadership card"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone-line bg-white text-royal-800 shadow-xs transition-all active:bg-royal-700 active:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {leadershipCards.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    holdAutoplay();
                    scrollToCard(i);
                  }}
                  className={`h-2 rounded-full transition-all ${
                    i === activeIndex
                      ? "w-6 bg-ember-500"
                      : "w-2 bg-stone-300"
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>

            <span className="font-display text-xs font-semibold text-ink">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(leadershipCards.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
