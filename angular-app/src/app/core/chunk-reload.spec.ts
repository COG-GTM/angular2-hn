import { NavigationError } from '@angular/router';
import { reloadOnChunkLoadError } from './chunk-reload';

const reload = vi.fn();
const chunkError = (message = 'Failed to fetch dynamically imported module: /chunk-X.js') =>
  new NavigationError(1, '/item/1', new TypeError(message));

beforeEach(() => {
  sessionStorage.clear();
  vi.stubGlobal('location', { ...window.location, reload });
});
afterEach(() => {
  vi.unstubAllGlobals();
  reload.mockReset();
});

describe('reloadOnChunkLoadError', () => {
  it('reloads once when a chunk fails and records when', () => {
    reloadOnChunkLoadError(chunkError());
    expect(reload).toHaveBeenCalledTimes(1);
    expect(Number(sessionStorage.getItem('chunkReloadedAt'))).toBeGreaterThan(0);
  });

  it('reloads again for a failure long after an earlier reload', () => {
    sessionStorage.setItem('chunkReloadedAt', String(Date.now() - 10 * 60_000));
    reloadOnChunkLoadError(chunkError());
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not reload again within 5 minutes, or for other errors', () => {
    sessionStorage.setItem('chunkReloadedAt', String(Date.now() - 60_000));
    reloadOnChunkLoadError(chunkError());
    sessionStorage.clear();
    reloadOnChunkLoadError(chunkError('Cannot read properties of undefined'));
    expect(reload).not.toHaveBeenCalled();
  });
});
