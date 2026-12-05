/**
 * Component: Library page "Only mine" toggle (remembered per device)
 * Documentation: documentation/features/library-view.md
 */

// @vitest-environment jsdom

import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SWRConfig } from 'swr';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetMockRouter, routerMock, setMockPathname, setMockSearchParams } from '../../helpers/mock-next-navigation';
import { PreferencesProvider } from '@/contexts/PreferencesContext';
import { ToastProvider } from '@/components/ui/Toast';
import { item, response } from './fixtures';

const ME = '582a57d9-6453-4802-aa85-f984ae59a06d';
const OTHER = '11111111-2222-4333-8444-555555555555';

const fetchMock = vi.hoisted(() => vi.fn());
vi.mock('@/lib/utils/api', () => ({ fetchWithAuth: (url: string, init?: RequestInit) => fetchMock(url, init) }));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ accessToken: 'token', user: { id: '582a57d9-6453-4802-aa85-f984ae59a06d', role: 'user', username: 'cecile' } }),
}));
vi.mock('next/image', () => ({
  __esModule: true,
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ fill, alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean }) => <img alt={alt ?? ''} data-fill={fill ? 'true' : undefined} {...props} />,
}));
vi.mock('@/components/requests/InteractiveTorrentSearchModal', () => ({ InteractiveTorrentSearchModal: () => null }));

import { LibraryView } from '@/components/library/LibraryView';

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const ALL = '/api/library?limit=60';
const MINE = `/api/library?requestedBy=${ME}&limit=60`;
const facets = {
  ...response([]).facets,
  requestedBy: [
    { userId: ME, username: 'cecile', count: 1 },
    { userId: OTHER, username: 'john', count: 1 },
  ],
};

function renderView() {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <PreferencesProvider>
        <ToastProvider>
          <LibraryView />
        </ToastProvider>
      </PreferencesProvider>
    </SWRConfig>
  );
}

const urls = () => fetchMock.mock.calls.map((c) => c[0] as string).filter((u) => !u.includes('live=1'));

beforeEach(() => {
  fetchMock.mockReset();
  resetMockRouter();
  setMockPathname('/library');
  localStorage.clear();
  fetchMock.mockImplementation(async (url: string) => {
    if (url.includes('live=1')) return ok({ items: [], refreshMs: 0 });
    return ok(response([item()], { facets }));
  });
});

describe('LibraryView "Only mine"', () => {
  it('turning it on filters to my requests and remembers it; turning it off shows everyone again', async () => {
    renderView();
    const button = await screen.findByRole('button', { name: 'Only mine' });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(button);
    await waitFor(() => expect(urls()).toContain(MINE));
    const active = screen.getByRole('button', { name: 'Only mine' });
    expect(active).toHaveAttribute('aria-pressed', 'true');
    // Pressed state must not keep the white control background (it hid the white label).
    expect(active.className).toContain('bg-blue-600');
    expect(active.className).not.toMatch(/(^|\s)bg-white(\s|$)/);
    expect(JSON.parse(localStorage.getItem('preferences')!).onlyMine).toBe(true);
    await waitFor(() => expect(routerMock.replace).toHaveBeenLastCalledWith(`/library?requestedBy=${ME}`, { scroll: false }));

    fireEvent.click(screen.getByRole('button', { name: 'Only mine' }));
    await waitFor(() => expect(routerMock.replace).toHaveBeenLastCalledWith('/library', { scroll: false }));
    expect(JSON.parse(localStorage.getItem('preferences')!).onlyMine).toBe(false);
  });

  it('when remembered, the first load is already filtered (no unfiltered fetch)', async () => {
    localStorage.setItem('preferences', JSON.stringify({ onlyMine: true }));
    renderView();
    await waitFor(() => expect(urls()).toContain(MINE));
    expect(urls()).not.toContain(ALL);
    expect(await screen.findByRole('button', { name: 'Only mine' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('a requester filter in the link wins over the remembered setting', async () => {
    localStorage.setItem('preferences', JSON.stringify({ onlyMine: true }));
    setMockSearchParams(`requestedBy=${OTHER}`);
    renderView();
    await waitFor(() => expect(urls()).toContain(`/api/library?requestedBy=${OTHER}&limit=60`));
    expect(urls()).not.toContain(MINE);
    expect(await screen.findByRole('button', { name: 'Only mine' })).toHaveAttribute('aria-pressed', 'false');
  });
});
