import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

function mockMatchMedia(matches = false) {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
    }));
}

mockMatchMedia();
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;

afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.restoreAllMocks();
    mockMatchMedia();
});
