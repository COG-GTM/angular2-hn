import { inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

declare global {
  interface Window {
    ga?: (...args: unknown[]) => void;
  }
}

/** Sends a Google Analytics pageview for every completed navigation. */
export function trackPageviews(): void {
  inject(Router)
    .events.pipe(filter((event) => event instanceof NavigationEnd))
    .subscribe((event) => {
      const page = event.urlAfterRedirects.split('#')[0];
      window.ga?.('set', 'page', page);
      window.ga?.('send', 'pageview');
    });
}
