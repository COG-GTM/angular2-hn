import {
  ApplicationConfig,
  isDevMode,
  provideBrowserGlobalErrorListeners,
  provideEnvironmentInitializer,
} from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withNavigationErrorHandler } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';

import { routes } from './app.routes';
import { clearChunkReloadMarker, reloadOnChunkLoadError } from './core/chunk-reload';
import { trackPageviews } from './core/pageviews';
import { autoUpdateServiceWorker } from './core/sw-updates';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withNavigationErrorHandler(reloadOnChunkLoadError)),
    provideHttpClient(withFetch()),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
    provideEnvironmentInitializer(trackPageviews),
    provideEnvironmentInitializer(clearChunkReloadMarker),
    provideEnvironmentInitializer(autoUpdateServiceWorker),
  ],
};
