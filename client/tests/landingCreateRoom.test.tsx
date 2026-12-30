// @vitest-environment jsdom

import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Home } from '../src/pages/Home';
import { setUpLandingBrowser } from './landingTestEnv';

// New links use a hexadecimal room ID and an unpadded base64url key in the fragment.
const ROOM_URL = /^\/room\/([0-9a-f]{16})#([A-Za-z0-9_-]{43})$/;

const RoomAddress: React.FC = () => {
  const { pathname, hash } = useLocation();
  return <p data-testid="room-address">{`${pathname}${hash}`}</p>;
};

const renderLanding = () =>
  render(
    <MemoryRouter initialEntries={['/']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/room/:roomId" element={<RoomAddress />} />
      </Routes>
    </MemoryRouter>,
  );

const roomAddress = async () => {
  const address = await screen.findByTestId('room-address');
  return address.textContent ?? '';
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Landing page: Create Room on desktop', () => {
  it('opens a new room with a room id and a secret key in the address', async () => {
    setUpLandingBrowser({ width: 1440, height: 900 });
    renderLanding();

    fireEvent.click(screen.getByRole('button', { name: /create room/i }));

    expect(await roomAddress()).toMatch(ROOM_URL);
  });

  it('creates a different room id and key on every click', async () => {
    setUpLandingBrowser({ width: 1440, height: 900 });
    renderLanding();
    fireEvent.click(screen.getByRole('button', { name: /create room/i }));
    const first = await roomAddress();

    cleanup();
    renderLanding();
    fireEvent.click(screen.getByRole('button', { name: /create room/i }));
    const second = await roomAddress();

    expect(first).toMatch(ROOM_URL);
    expect(second).toMatch(ROOM_URL);
    const [, firstId, firstKey] = first.match(ROOM_URL) ?? [];
    const [, secondId, secondKey] = second.match(ROOM_URL) ?? [];

    expect(secondId).not.toBe(firstId);
    expect(secondKey).not.toBe(firstKey);
  });

  it('opens a new room from the Try it button in the header', async () => {
    setUpLandingBrowser({ width: 1440, height: 900 });
    renderLanding();

    const header = screen.getByRole('banner');
    fireEvent.click(within(header).getByRole('button', { name: /try it/i }));

    expect(await roomAddress()).toMatch(ROOM_URL);
  });

  it('opens a new room from Try it now in the About section', async () => {
    setUpLandingBrowser({ width: 1440, height: 900 });
    renderLanding();

    fireEvent.click(screen.getByRole('button', { name: /how it works/i }));
    fireEvent.click(await screen.findByRole('button', { name: /try it now/i }));

    expect(await roomAddress()).toMatch(ROOM_URL);
  });
});

describe('Landing page: Create Room on a phone', () => {
  it('opens a new room with a room id and a secret key in the address', async () => {
    setUpLandingBrowser({ width: 390, height: 844 });
    renderLanding();

    fireEvent.click(screen.getByRole('button', { name: /create room/i }));

    expect(await roomAddress()).toMatch(ROOM_URL);
  });

  it('opens a new room from the Try it button in the top bar', async () => {
    setUpLandingBrowser({ width: 390, height: 844 });
    renderLanding();

    fireEvent.click(screen.getAllByRole('button', { name: /^try it$/i })[0]);

    expect(await roomAddress()).toMatch(ROOM_URL);
  });

  it('opens a new room from Try it now in the About section', async () => {
    setUpLandingBrowser({ width: 390, height: 844 });
    renderLanding();

    fireEvent.click(screen.getByRole('button', { name: /try it now/i }));

    expect(await roomAddress()).toMatch(ROOM_URL);
  });
});
