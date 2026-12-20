import React from 'react';
import { ParticleMorphMode, MORPH_MODE_LABELS } from '../utils/profileAndPrompt';

interface TopNavProps {
  activeStage: 0 | 1 | 2 | 3;
  onSelectStage: (stage: 0 | 1 | 2 | 3) => void;
  currentMode: ParticleMorphMode;
  isManualMode: boolean;
  onCycleMode: () => void;
}

const NAV_ITEMS: Array<{ stage: 0 | 1 | 2 | 3; code: string; label: string }> = [
  { stage: 0, code: '01', label: 'Intro' },
  { stage: 1, code: '02', label: 'Timeline' },
  { stage: 2, code: '03', label: 'Work' },
  { stage: 3, code: '04', label: 'Stack' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeStage,
  onSelectStage,
  currentMode,
  isManualMode,
  onCycleMode,
}) => {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b border-[#111110]/15 bg-[#f4f1ea]/92 backdrop-blur-md"
      role="banner"
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6"
      >
        <div className="flex min-w-0 shrink-0 items-center gap-3 whitespace-nowrap">
          <a
            href="/"
            className="font-mono-swiss text-[12px] font-medium text-[#4a4742] transition-colors hover:text-[#d9381e]"
          >
            ← JEDI.UZ
          </a>
          <span className="hidden h-3.5 w-px bg-[#111110]/20 sm:inline-block" aria-hidden="true" />
          <a
            href="#stage-top"
            onClick={(e) => {
              e.preventDefault();
              onSelectStage(0);
            }}
            className="hidden items-center gap-2 text-[13px] font-extrabold tracking-[0.1em] text-[#111110] sm:inline-flex"
          >
            <span className="text-[10px] text-[#d9381e]" aria-hidden="true">▲</span>
            <span>IBROHIMJONOV</span>
          </a>
        </div>

        <div className="hidden items-center gap-5 whitespace-nowrap md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeStage === item.stage;
            return (
              <button
                key={item.stage}
                type="button"
                onClick={() => onSelectStage(item.stage)}
                aria-current={isActive ? 'step' : undefined}
                className={`font-mono-swiss cursor-pointer border-b-2 py-1 text-[12px] tracking-[0.04em] transition-colors ${
                  isActive
                    ? 'border-[#d9381e] font-semibold text-[#111110]'
                    : 'border-transparent font-medium text-[#4a4742] hover:text-[#111110]'
                }`}
              >
                <span className={isActive ? 'text-[#d9381e]' : 'text-[#767169]'}>{item.code}</span>{' '}
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          <button
            type="button"
            onClick={onCycleMode}
            title="Cycle 3D particle form (follows scroll by default)"
            className="font-mono-swiss cursor-pointer border border-[#111110]/22 bg-[#f4f1ea] px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#111110] transition-colors hover:border-[#d9381e] hover:text-[#d9381e]"
          >
            {MORPH_MODE_LABELS[currentMode]}
            {isManualMode ? ' *' : ''}
          </button>
          <a
            href="/login"
            className="font-mono-swiss border border-[#111110] bg-[#111110] px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#f4f1ea] transition-colors hover:border-[#d9381e] hover:bg-[#d9381e]"
          >
            JEDI ERP →
          </a>
        </div>
      </nav>
    </header>
  );
};
