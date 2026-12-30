import React from 'react';
import { WoodenButton } from './WoodenButton';

interface AboutSectionProps {
  onTryIt: () => void;
}

export const STEPS = [
  { title: 'Create a room', text: 'Your browser makes a fresh secret key. The server never sees it.' },
  { title: 'Share the link', text: 'The key rides after the # in the link, a part browsers never send to the server.' },
  { title: 'Talk, then leave', text: 'Messages are encrypted before they leave your browser. When the crew leaves, the room is gone.' },
];

/** About section: what ChatterRoom is and how it works, beside the floating message bottle drawn by the ocean background. */
export const AboutSection: React.FC<AboutSectionProps> = ({ onTryIt }) => (
  // On desktop the ::before (8rem, shrinking to 1.5rem) and ::after (2rem) spacers hold the content 3rem below centre, and
  // only the top one gives way on short screens. The column starts 25rem in at 1024px wide and reaches 56% by about 1430px.
  // --about-gap scales the vertical gaps from 0.625rem at 600px tall to 1rem at 650px.
  <section className="absolute inset-0 z-10 flex flex-col justify-end bg-gradient-to-t from-[#0B111A] from-50% via-[#0B111A]/80 to-transparent px-6 pb-12 sm:px-12 [--about-gap:clamp(0.625rem,0.625rem_+_(100vh_-_600px)_*_0.12,1rem)] md:left-[min(56%,25rem_+_(100vw_-_64rem)_*_0.765)] md:justify-center md:bg-none md:pb-0 md:pl-0 md:pr-14 md:before:h-32 md:before:min-h-6 md:after:h-8 md:after:shrink-0">
    <div className="landing-fade-in" style={{ animationDelay: '150ms' }}>
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">What is ChatterRoom?</p>
      {/* Sized (3rem from 1440px wide) and balanced so both lines end before the moon at 80vw. Up to 720px tall the heading is
          level with the moon, so it always takes two lines and grows more slowly. */}
      <h2 tabIndex={-1} className="mt-3 text-balance text-4xl font-extrabold leading-none tracking-tight sm:text-[length:clamp(2.25rem,3.34vw,3rem)] [@media(max-height:720px)]:max-w-[8em] [@media(max-height:720px)]:text-[length:clamp(2.25rem,3.2vw,3rem)] focus:outline-none">Chat that sinks without a trace.</h2>
    </div>
    <p className="landing-fade-in mt-[calc(var(--about-gap)*1.25)] max-w-xl text-lg text-slate-300" style={{ animationDelay: '280ms' }}>
      ChatterRoom is an end-to-end encrypted, zero-storage chat. Open a room, share the link, talk. Messages are
      encrypted in your browser, and the room is gone once everyone leaves.
    </p>

    {/* How it works */}
    <ol className="landing-fade-in mt-[calc(var(--about-gap)*1.75)] max-w-xl space-y-[var(--about-gap)]" style={{ animationDelay: '410ms' }}>
      {STEPS.map((step, i) => (
        <li key={step.title} className="flex gap-4">
          <span className="font-mono text-sm font-bold text-amber-400">0{i + 1}</span>
          <div>
            <p className="font-semibold text-slate-100">{step.title}</p>
            <p className="text-sm text-slate-400">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>

    <div className="landing-fade-in mt-[calc(var(--about-gap)*2)]" style={{ animationDelay: '540ms' }}>
      <WoodenButton variant="signboard" onClick={onTryIt}>
        Try it now
      </WoodenButton>
    </div>
  </section>
);
