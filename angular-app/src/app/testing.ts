import { Story } from './api/types';

export function story(overrides: Partial<Story> = {}): Story {
  return {
    id: 1,
    title: 'A story',
    points: 42,
    user: 'pg',
    time: 0,
    time_ago: '2 hours ago',
    type: 'link',
    url: 'https://example.com/a',
    domain: 'example.com',
    comments: [],
    comments_count: 3,
    ...overrides,
  };
}

export function stubMatchMedia(dark = false) {
  const listeners: ((e: MediaQueryListEvent) => void)[] = [];
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: dark,
    media: query,
    addEventListener: (_: string, l: (e: MediaQueryListEvent) => void) => listeners.push(l),
    removeEventListener: vi.fn(),
  }));
  return (matches: boolean) => listeners.forEach((l) => l({ matches } as MediaQueryListEvent));
}

export const text = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
