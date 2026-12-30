import React from 'react';
import { WoodenButton } from './WoodenButton';
import { DESKTOP_SHIP_MAX_WIDTH, STOPS } from './AnimatedOceanBackground';

interface HeroSectionProps {
  onSetSail: () => void;
  onExplore: () => void;
}

// The Home ship's box is centred at x of the screen width and is min(size × height, DESKTOP_SHIP_MAX_WIDTH × width) wide.
// The hero column stops 1rem short of the box's left edge, or at 52% of the width when the ship is further right.
const { x, size } = STOPS[0].ship;
const HERO_COLUMN = `min(52vw, ${x * 100}vw - min(${size * 50}vh, ${DESKTOP_SHIP_MAX_WIDTH * 50}vw) - 1rem)`;

/** Landing hero: welcome heading over the full-screen ship, with Create Room and How it works. */
export const HeroSection: React.FC<HeroSectionProps> = ({ onSetSail, onExplore }) => (
  // On desktop the top padding and the shrinkable ::after spacer both match the Home header's height, so centred content
  // never slides under the header and only the space below it gives way on short screens
  <section
    style={{ '--hero-column': HERO_COLUMN } as React.CSSProperties}
    className="absolute inset-0 z-10 flex flex-col justify-end bg-gradient-to-t from-[#0B111A] from-40% via-[#0B111A]/50 via-55% to-transparent to-70% px-6 pb-14 sm:px-12 md:w-[var(--hero-column)] md:justify-center md:bg-none md:pb-0 md:pl-16 md:pr-0 md:pt-[4.75rem] md:after:h-[4.75rem] lg:pl-24"
  >
    <p className="landing-fade-in flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-amber-400" style={{ animationDelay: '0ms' }}>
      <span className="h-px w-8 bg-amber-400/70" aria-hidden="true" />
      Encrypted chat · open source
    </p>
    {/* "ChatterRoom" is about 6.3em wide, so this size fits it between the 6rem left padding and the column's right edge */}
    <h1 tabIndex={-1} style={{ animationDelay: '90ms' }} className="landing-fade-in mt-5 text-5xl font-extrabold leading-[0.92] tracking-tight text-slate-50 sm:text-7xl lg:text-[length:clamp(3rem,(var(--hero-column)_-_6rem)_/_6.3,5.5rem)] focus:outline-none">
      Welcome to
      <br />
      ChatterRoom
    </h1>
    <p className="landing-fade-in mt-6 max-w-md text-lg leading-relaxed text-slate-300" style={{ animationDelay: '180ms' }}>
      Private chat rooms that vanish when the crew leaves. Every message is locked in your browser before it sets sail.
    </p>
    <div className="landing-fade-in mt-9 flex flex-wrap items-center gap-x-8 gap-y-4" style={{ animationDelay: '270ms' }}>
      <WoodenButton variant="signboard" onClick={onSetSail}>
        {/* Anchor icon */}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <circle cx="12" cy="5" r="2.5" />
          <path d="M12 7.5V21M8 11h8M4 14c0 4 3.6 7 8 7s8-3 8-7" />
        </svg>
        Create Room
      </WoodenButton>
      <WoodenButton variant="plank" onClick={onExplore}>
        How it works
      </WoodenButton>
    </div>
  </section>
);
