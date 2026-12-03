import { NavigationError } from '@angular/router';
import { reloadOnChunkLoadError } from './chunk-reload';

const assign = vi.fn();
const chunkError = (message = 'Failed to fetch dynamically imported module: /chunk-X.js') =>
  new NavigationError(1, '/item/1', new TypeError(message));

beforeEach(() => {
  sessionStorage.clear();
  vi.stubGlobal('location', { ...window.location, assign });
});
afterEach(() => {
  vi.unstubAllGlobals();
  assign.mockReset();
});

describe('reloadOnChunkLoadError', () => {
  it('loads the destination in full once when its chunk fails, and records when', () => {
    reloadOnChunkLoadError(chunkError());
    expect(assign).toHaveBeenCalledExactlyOnceWith('/item/1');
    expect(Number(sessionStorage.getItem('chunkReloadedAt'))).toBeGreaterThan(0);
  });

  it('reloads again for a failure long after an earlier reload', () => {
    sessionStorage.setItem('chunkReloadedAt', String(Date.now() - 10 * 60_000));
    reloadOnChunkLoadError(chunkError());
    expect(assign).toHaveBeenCalledTimes(1);
  });

  it('does not reload again within 5 minutes, or for other errors', () => {
    sessionStorage.setItem('chunkReloadedAt', String(Date.now() - 60_000));
    reloadOnChunkLoadError(chunkError());
    sessionStorage.clear();
    reloadOnChunkLoadError(chunkError('Cannot read properties of undefined'));
    expect(assign).not.toHaveBeenCalled();
  });
});
