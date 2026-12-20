import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ALL_MORPH_MODES,
  computeScrollCameraPose,
  ParticleMorphMode,
  PROFILE,
  STAGE_DEFAULT_MODES,
} from './utils/profileAndPrompt';
import { TopNav } from './components/TopNav';
import { ParticleSelfCanvas } from './components/ParticleSelfCanvas';

export default function App() {
  const scrollProgressRef = useRef<number>(0);
  const activeStageRef = useRef<0 | 1 | 2 | 3>(0);

  const [activeStage, setActiveStage] = useState<0 | 1 | 2 | 3>(0);
  const [manualMode, setManualMode] = useState<ParticleMorphMode | null>(null);

  const activeMode: ParticleMorphMode = manualMode ?? STAGE_DEFAULT_MODES[activeStage];

  const cycleMode = useCallback(() => {
    setManualMode((prev) => {
      const current = prev ?? STAGE_DEFAULT_MODES[activeStageRef.current];
      const idx = ALL_MORPH_MODES.indexOf(current);
      return ALL_MORPH_MODES[(idx + 1) % ALL_MORPH_MODES.length];
    });
  }, []);

  const jumpToStage = useCallback((stage: 0 | 1 | 2 | 3) => {
    const targets: Record<0 | 1 | 2 | 3, number> = {
      0: 0,
      1: 0.36,
      2: 0.62,
      3: 0.90,
    };
    const track = document.getElementById('particle-self-stage-track');
    if (track) {
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: track.offsetTop + targets[stage] * scrollable,
        behavior: 'smooth',
      });
    }
    setManualMode(null);
  }, []);

  // Zero-rerender scroll sync: updates ref inside rAF, only triggers React state on stage change (max 4 renders)
  useEffect(() => {
    let ticking = false;
    let trackEl = document.getElementById('particle-self-stage-track');
    let cachedTop = trackEl ? trackEl.offsetTop : 0;
    let cachedDist = trackEl ? Math.max(1, trackEl.offsetHeight - window.innerHeight) : 1;

    const measure = () => {
      trackEl = document.getElementById('particle-self-stage-track');
      if (trackEl) {
        cachedTop = trackEl.offsetTop;
        cachedDist = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      }
    };

    const sync = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      const p = Math.min(1, Math.max(0, (y - cachedTop) / cachedDist));
      scrollProgressRef.current = p;

      const nextStage = computeScrollCameraPose(p).activeStage;
      if (nextStage !== activeStageRef.current) {
        activeStageRef.current = nextStage;
        setActiveStage(nextStage);
        setManualMode(null);
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(sync);
      }
    };

    measure();
    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <div id="stage-top" data-active-stage={activeStage} className="min-h-screen bg-[#f4f1ea] text-[#111110]">
      <TopNav
        activeStage={activeStage}
        onSelectStage={jumpToStage}
        currentMode={activeMode}
        isManualMode={manualMode !== null}
        onCycleMode={cycleMode}
      />

      <main>
        <div id="particle-self-stage-track" className="relative h-[420vh] w-full">
          <div className="sticky top-0 h-screen h-[100dvh] w-full overflow-hidden bg-[#f4f1ea]">
            {/* Full-screen GPU Ink Particle Canvas directly on Swiss stone paper */}
            <div className="absolute inset-0 z-10">
              <ParticleSelfCanvas scrollProgressRef={scrollProgressRef} activeMode={activeMode} />
            </div>

            {/* Subtle top paper scrim so stage 0 headline stays crisp */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-15 h-56"
              style={{
                background:
                  'linear-gradient(180deg, rgba(244,241,234,0.92) 0%, rgba(244,241,234,0.55) 62%, transparent 100%)',
              }}
              aria-hidden="true"
            />

            {/* Stage Overlay Container */}
            <div className="pointer-events-none relative z-20 mx-auto flex h-full w-full max-w-[1280px] flex-col px-4 pt-20 pb-6 sm:px-6 sm:pt-22 sm:pb-8">
              {/* STAGE 01: INTRO */}
              {activeStage === 0 && (
                <section key="stage-0" className="stage-enter flex h-full flex-col justify-between">
                  <div className="mx-auto max-w-3xl text-center">
                    <p className="font-mono-swiss text-[11px] font-medium uppercase tracking-[0.14em] text-[#d9381e]">
                      {PROFILE.eyebrow}
                    </p>
                    <h1 className="mt-2.5 text-[clamp(2.25rem,6vw,4.75rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-[#111110]">
                      {PROFILE.displayFirst}{' '}
                      <span className="text-[#d9381e]">{PROFILE.displayLast}</span>
                    </h1>
                  </div>

                  <div className="pointer-events-auto mx-auto flex w-full max-w-[560px] flex-col items-center gap-3 text-center">
                    <div className="swiss-panel px-4 py-3 sm:px-5 sm:py-3.5">
                      <p className="text-[14px] leading-relaxed text-[#4a4742] sm:text-[15px]">
                        {PROFILE.introLine}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 border-t border-[#111110]/12 pt-2.5">
                        <button
                          type="button"
                          onClick={() => jumpToStage(1)}
                          className="font-mono-swiss cursor-pointer text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#111110] transition-colors hover:text-[#d9381e]"
                        >
                          01 → 04 Scroll to explore ↓
                        </button>
                        <span className="text-[#111110]/25" aria-hidden="true">·</span>
                        <a
                          href="/"
                          className="font-mono-swiss text-[11.5px] font-medium uppercase tracking-[0.08em] text-[#4a4742] transition-colors hover:text-[#d9381e]"
                        >
                          Globe View ←
                        </a>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* STAGE 02: TIMELINE */}
              {activeStage === 1 && (
                <section
                  key="stage-1"
                  className="stage-enter mt-auto flex w-full justify-end pb-1 md:my-auto md:pb-0"
                >
                  <div className="pointer-events-auto swiss-panel w-full max-w-[500px] p-5 sm:p-6">
                    <p className="font-mono-swiss text-[11px] font-medium uppercase tracking-[0.14em] text-[#d9381e]">
                      02 / TIMELINE · 2023 — 2026
                    </p>
                    <h2 className="mt-2 text-[clamp(1.35rem,2.4vw,1.85rem)] font-bold leading-tight tracking-[-0.025em] text-[#111110]">
                      Academic path from Fergana to Tashkent.
                    </h2>
                    <div className="mt-4 divide-y divide-[#111110]/14 border-y border-[#111110]/14">
                      {PROFILE.timeline.map((item) => (
                        <div key={item.year} className="grid grid-cols-[54px_minmax(0,1fr)] gap-3 py-3">
                          <span className="font-mono-swiss text-[13px] font-semibold text-[#d9381e]">
                            {item.year}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[14px] font-semibold text-[#111110]">
                              {item.institution}
                            </p>
                            <p className="mt-0.5 text-[13px] leading-snug text-[#4a4742]">
                              {item.summary}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => jumpToStage(0)}
                        className="font-mono-swiss cursor-pointer text-[11px] uppercase tracking-[0.08em] text-[#767169] hover:text-[#111110]"
                      >
                        ← Intro
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpToStage(2)}
                        className="font-mono-swiss cursor-pointer text-[11px] font-semibold uppercase tracking-[0.08em] text-[#111110] hover:text-[#d9381e]"
                      >
                        Next: Shipped Work ↓
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* STAGE 03: SHIPPED WORK */}
              {activeStage === 2 && (
                <section
                  key="stage-2"
                  className="stage-enter mt-auto flex w-full justify-start pb-1 md:my-auto md:pb-0"
                >
                  <div className="pointer-events-auto swiss-panel w-full max-w-[540px] p-5 sm:p-6">
                    <p className="font-mono-swiss text-[11px] font-medium uppercase tracking-[0.14em] text-[#d9381e]">
                      03 / SHIPPED WORK
                    </p>
                    <h2 className="mt-2 text-[clamp(1.35rem,2.4vw,1.85rem)] font-bold leading-tight tracking-[-0.025em] text-[#111110]">
                      Production apps and WebGL builds.
                    </h2>
                    <div className="mt-4 divide-y divide-[#111110]/14 border-y border-[#111110]/14">
                      {PROFILE.projects.map((proj) => (
                        <div key={proj.index} className="py-3">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="flex items-baseline gap-2.5">
                              <span className="font-mono-swiss text-[11.5px] font-semibold text-[#767169]">
                                {proj.index}
                              </span>
                              <h3 className="text-[15px] font-bold text-[#111110]">{proj.title}</h3>
                            </div>
                            <a
                              href={proj.href}
                              target={proj.external ? '_blank' : undefined}
                              rel={proj.external ? 'noopener noreferrer' : undefined}
                              className="font-mono-swiss text-[11.5px] font-semibold text-[#d9381e] hover:underline"
                            >
                              {proj.linkLabel}
                            </a>
                          </div>
                          <p className="mt-1 text-[13px] leading-snug text-[#4a4742]">
                            {proj.summary}
                          </p>
                          <p className="font-mono-swiss mt-1.5 text-[11px] text-[#767169]">
                            {proj.stack.join(' · ')}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => jumpToStage(1)}
                        className="font-mono-swiss cursor-pointer text-[11px] uppercase tracking-[0.08em] text-[#767169] hover:text-[#111110]"
                      >
                        ← Timeline
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpToStage(3)}
                        className="font-mono-swiss cursor-pointer text-[11px] font-semibold uppercase tracking-[0.08em] text-[#111110] hover:text-[#d9381e]"
                      >
                        Next: Stack &amp; Contact ↓
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* STAGE 04: STACK & CONTACT */}
              {activeStage === 3 && (
                <section
                  key="stage-3"
                  className="stage-enter mt-auto flex w-full justify-center pb-1"
                >
                  <div className="pointer-events-auto swiss-panel w-full max-w-[920px] p-5 sm:p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#111110]/14 pb-3">
                      <div>
                        <p className="font-mono-swiss text-[11px] font-medium uppercase tracking-[0.14em] text-[#d9381e]">
                          04 / STACK &amp; DIRECT CONTACT
                        </p>
                        <h2 className="mt-1 text-[clamp(1.25rem,2.2vw,1.65rem)] font-bold tracking-[-0.025em] text-[#111110]">
                          Tools I use and where to reach me.
                        </h2>
                      </div>
                      <a
                        href="/"
                        className="font-mono-swiss text-[11.5px] font-medium uppercase tracking-[0.08em] text-[#4a4742] hover:text-[#d9381e]"
                      >
                        ← Return to Globe
                      </a>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {PROFILE.stackGroups.map((group) => (
                        <div key={group.label} className="min-w-0">
                          <h3 className="font-mono-swiss text-[11px] font-semibold uppercase tracking-[0.1em] text-[#767169]">
                            {group.label}
                          </h3>
                          <ul className="mt-1.5 space-y-1 text-[13.5px] text-[#111110]">
                            {group.items.map((item) => (
                              <li key={item} className="flex items-center gap-2">
                                <span
                                  className={`inline-block h-1.5 w-1.5 shrink-0 ${
                                    item.includes('learning') ? 'bg-[#d9381e]' : 'bg-[#111110]/45'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#111110]/14 pt-4">
                      <a
                        href={PROFILE.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono-swiss border border-[#d9381e] bg-[#d9381e] px-3 py-1.5 text-[11.5px] font-medium text-[#faf8f4] transition-colors hover:bg-[#b92d16]"
                      >
                        Telegram {PROFILE.telegramHandle} ↗
                      </a>
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="font-mono-swiss border border-[#111110]/25 bg-[#f4f1ea] px-3 py-1.5 text-[11.5px] font-medium text-[#111110] transition-colors hover:border-[#111110]"
                      >
                        {PROFILE.email}
                      </a>
                      <a
                        href={PROFILE.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono-swiss border border-[#111110]/25 bg-[#f4f1ea] px-3 py-1.5 text-[11.5px] font-medium text-[#111110] transition-colors hover:border-[#111110]"
                      >
                        GitHub ↗
                      </a>
                      <a
                        href="/login"
                        className="font-mono-swiss ml-auto text-[11.5px] font-semibold text-[#111110] hover:text-[#d9381e]"
                      >
                        Open JEDI ERP →
                      </a>
                    </div>
                  </div>
                </section>
              )}
            </div>

            {/* Minimal Bottom Stage Progress Rail */}
            <div
              className="pointer-events-none absolute right-4 bottom-3 left-4 z-25 mx-auto flex max-w-[1280px] items-center justify-between font-mono-swiss text-[10.5px] uppercase tracking-[0.1em] text-[#767169] sm:right-6 sm:left-6"
              aria-hidden="true"
            >
              <span>0{activeStage + 1} / 04</span>
              <span>{activeMode.toUpperCase()}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
