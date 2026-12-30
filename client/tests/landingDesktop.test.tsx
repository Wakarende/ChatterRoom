// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Home } from '../src/pages/Home';
import { STACK } from '../src/components/landing/TechStackSection';
import { setUpLandingBrowser } from './landingTestEnv';

const REPO_URL = 'https://github.com/PiratesOfDevs/ChatterRoom';
const SECTIONS = ['Home', 'About', 'Features', 'Tech stack', 'Crew'];
const SECTION_HEADINGS = [
  'Welcome to ChatterRoom',
  'Chat that sinks without a trace.',
  'Private by design, not by promise.',
  'How the ship is built.',
  'The crew who built it.',
];

const renderLanding = () =>
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Home />
    </MemoryRouter>,
  );

const sectionNav = () => screen.getByRole('navigation', { name: 'Sections' });
const navButton = (label: string) => within(sectionNav()).getByRole('button', { name: label });

/** Goes to a section with the side nav and waits for its heading. */
const goTo = async (label: string) => {
  fireEvent.click(navButton(label));
  await screen.findByRole('heading', { name: SECTION_HEADINGS[SECTIONS.indexOf(label)] });
};

beforeEach(() => setUpLandingBrowser({ width: 1440, height: 900 }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Landing page (desktop): hero', () => {
  it('shows the brand, welcome heading, short explanation and calls to action', () => {
    renderLanding();
    const header = screen.getByRole('banner');

    expect(header.textContent).toContain('ChatterRoom');
    expect(screen.getByRole('heading', { level: 1, name: 'Welcome to ChatterRoom' })).toBeTruthy();
    expect(screen.getByText(/private chat rooms that vanish when the crew leaves/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /create room/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /how it works/i })).toBeTruthy();
    expect(within(header).getByRole('button', { name: /try it/i })).toBeTruthy();
  });

  it('keeps the side rails hidden and out of reach until the visitor leaves the hero', () => {
    renderLanding();

    const rail = sectionNav().closest('aside');
    expect(rail?.hasAttribute('inert')).toBe(true);
  });
});

describe('Landing page (desktop): About section', () => {
  it('opens from How it works and explains ChatterRoom in three steps', async () => {
    renderLanding();

    fireEvent.click(screen.getByRole('button', { name: /how it works/i }));

    expect(await screen.findByRole('heading', { name: 'Chat that sinks without a trace.' })).toBeTruthy();
    expect(screen.getByText(/end-to-end encrypted, zero-storage chat/i)).toBeTruthy();
    const steps = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(steps.map((step) => step.querySelector('p')?.textContent)).toEqual(['Create a room', 'Share the link', 'Talk, then leave']);
    expect(screen.getByRole('button', { name: /try it now/i })).toBeTruthy();
  });

  it('shows the side rails once the visitor reaches About', async () => {
    renderLanding();

    fireEvent.click(screen.getByRole('button', { name: /how it works/i }));
    await screen.findByRole('heading', { name: 'Chat that sinks without a trace.' });

    expect(sectionNav().closest('aside')?.hasAttribute('inert')).toBe(false);
  });
});

describe('Landing page (desktop): side navigation', () => {
  it.each(SECTIONS.slice(1).map((label) => [label]))('shows the %s section and marks it as current', async (label) => {
    renderLanding();
    fireEvent.click(screen.getByRole('button', { name: /how it works/i }));
    await screen.findByRole('heading', { name: SECTION_HEADINGS[1] });

    await goTo(label);

    expect(navButton(label).getAttribute('aria-current')).toBe('true');
    SECTIONS.filter((other) => other !== label).forEach((other) => expect(navButton(other).getAttribute('aria-current')).toBeNull());
    const position = String(SECTIONS.indexOf(label) + 1).padStart(2, '0');
    expect(screen.getByText(position, { selector: 'b' }).parentElement?.textContent).toBe(`${position} / 05`);
  });

  it('moves one section at a time with the next and previous buttons', async () => {
    renderLanding();
    fireEvent.click(screen.getByRole('button', { name: /how it works/i }));
    await screen.findByRole('heading', { name: SECTION_HEADINGS[1] });

    fireEvent.click(screen.getByRole('button', { name: 'Next section' }));
    expect(await screen.findByRole('heading', { name: SECTION_HEADINGS[2] })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Previous section' }));
    expect(await screen.findByRole('heading', { name: SECTION_HEADINGS[1] })).toBeTruthy();
  });

  it('disables Next on the last section', async () => {
    renderLanding();
    fireEvent.click(screen.getByRole('button', { name: /how it works/i }));
    await screen.findByRole('heading', { name: SECTION_HEADINGS[1] });

    await goTo('Crew');

    expect(screen.getByRole('button', { name: 'Next section' }).hasAttribute('disabled')).toBe(true);
  });

  it('returns to the hero from the brand mark', async () => {
    renderLanding();
    fireEvent.click(screen.getByRole('button', { name: /how it works/i }));
    await screen.findByRole('heading', { name: SECTION_HEADINGS[1] });

    fireEvent.click(screen.getByRole('button', { name: 'ChatterRoom, back to the start' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Welcome to ChatterRoom' })).toBeTruthy();
  });
});

describe('Landing page (desktop): keyboard focus', () => {
  it('moves focus to the About heading after How it works', async () => {
    renderLanding();
    const explore = screen.getByRole('button', { name: /how it works/i });
    explore.focus();

    fireEvent.click(explore);

    const heading = await screen.findByRole('heading', { name: SECTION_HEADINGS[1] });
    await waitFor(() => expect(document.activeElement).toBe(heading));
  });

  it('keeps focus on the side nav button that was used', async () => {
    renderLanding();
    fireEvent.click(screen.getByRole('button', { name: /how it works/i }));
    await screen.findByRole('heading', { name: SECTION_HEADINGS[1] });
    navButton('Features').focus();

    await goTo('Features');

    expect(document.activeElement).toBe(navButton('Features'));
  });

  it('moves focus to the hero heading when the side rails close on the way back', async () => {
    renderLanding();
    fireEvent.click(screen.getByRole('button', { name: /how it works/i }));
    await screen.findByRole('heading', { name: SECTION_HEADINGS[1] });
    navButton('Home').focus();

    fireEvent.click(navButton('Home'));

    const heading = await screen.findByRole('heading', { level: 1, name: SECTION_HEADINGS[0] });
    await waitFor(() => expect(document.activeElement).toBe(heading));
  });

  it('leaves focus alone when the page first opens', () => {
    renderLanding();

    expect(document.activeElement).toBe(document.body);
  });
});

describe('Landing page (desktop): Tech stack for screen readers', () => {
  it('lists every part of the repo with its tools, and keeps the annotated blueprint as one image', async () => {
    renderLanding();
    fireEvent.click(screen.getByRole('button', { name: /how it works/i }));
    await screen.findByRole('heading', { name: SECTION_HEADINGS[1] });
    await goTo('Tech stack');

    const section = screen.getByRole('heading', { name: SECTION_HEADINGS[3] }).closest('section') as HTMLElement;
    const parts = within(section).getAllByRole('listitem');
    expect(parts).toHaveLength(STACK.length);
    STACK.forEach((note, i) => {
      expect(parts[i].textContent).toContain(note.folder);
      expect(parts[i].textContent).toContain(note.name);
      note.tools.flat().forEach((tool) => expect(parts[i].textContent).toContain(tool));
    });
    expect(within(section).getByRole('img', { name: /tech stack annotated/i })).toBeTruthy();
  });
});

describe('Landing page (desktop): links', () => {
  it('links the GitHub button to the ChatterRoom repository in a new tab', () => {
    renderLanding();

    const github = screen.getByRole('link', { name: /github/i });
    expect(github.getAttribute('href')).toBe(REPO_URL);
    expect(github.getAttribute('target')).toBe('_blank');
    expect(github.getAttribute('rel')).toContain('noreferrer');
  });

  it("links every crew poster to that contributor's GitHub profile in a new tab", async () => {
    renderLanding();
    fireEvent.click(screen.getByRole('button', { name: /how it works/i }));
    await screen.findByRole('heading', { name: SECTION_HEADINGS[1] });
    await goTo('Crew');

    // Collect the posters from every page of the notice board
    const links: HTMLAnchorElement[] = [];
    const nextPage = () => screen.queryByRole('button', { name: 'Next crew page' });
    for (;;) {
      links.push(...within(screen.getByRole('heading', { name: SECTION_HEADINGS[4] }).closest('section') as HTMLElement).getAllByRole<HTMLAnchorElement>('link'));
      const next = nextPage();
      if (!next || next.hasAttribute('disabled')) break;
      fireEvent.click(next);
    }

    expect(links.length).toBeGreaterThan(0);
    links.forEach((link) => {
      const login = link.closest('div')?.querySelector('p')?.textContent ?? '';
      const expected = login.startsWith('@') ? `https://github.com/${login.slice(1)}` : `${REPO_URL}/graphs/contributors`;
      expect(link.getAttribute('href')).toBe(expected);
      expect(link.getAttribute('target')).toBe('_blank');
    });
    expect(links.some((link) => link.getAttribute('href') === 'https://github.com/Wakarende')).toBe(true);
  });
});
