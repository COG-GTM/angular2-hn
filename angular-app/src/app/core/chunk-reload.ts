import { inject } from '@angular/core';
import { NavigationError, RouteConfigLoadEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

const RELOADED_KEY = 'chunkReloadedAt';
const RETRY_WINDOW_MS = 5 * 60_000;
const CHUNK_ERROR = /dynamically imported module|Importing a module script failed|Loading chunk/i;

/**
 * Loads the destination URL in full when its lazy route chunk fails to load, e.g. a tab opened before a deploy asks for a chunk
 * the new deployment no longer serves. A failure within 5 minutes of such a reload is left to the router,
 * so a chunk that keeps failing can't cause a reload loop.
 */
export function reloadOnChunkLoadError({ error, url }: NavigationError): void {
  if (!CHUNK_ERROR.test(String((error as Error | undefined)?.message ?? error))) return;
  if (Date.now() - Number(sessionStorage.getItem(RELOADED_KEY)) < RETRY_WINDOW_MS) return;
  sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
  // The router hasn't committed the destination yet, so reload() would reload the page being left.
  window.location.assign(url);
}

/** Clears the reload marker once a lazy route loads. */
export function clearChunkReloadMarker(): void {
  inject(Router)
    .events.pipe(filter((event) => event instanceof RouteConfigLoadEnd))
    .subscribe(() => sessionStorage.removeItem(RELOADED_KEY));
}
