import { inject } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';
import { filter } from 'rxjs';

/** Activates a new deployment as soon as the service worker has downloaded it. */
export function autoUpdateServiceWorker(): void {
  const updates = inject(SwUpdate);
  if (!updates.isEnabled) return;
  updates.versionUpdates
    .pipe(filter((event) => event.type === 'VERSION_READY'))
    .subscribe(() => updates.activateUpdate().then(() => document.location.reload()));
  updates.unrecoverable.subscribe(() => document.location.reload());
}
