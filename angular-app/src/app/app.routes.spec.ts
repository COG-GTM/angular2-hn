import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { text } from './testing';

describe('routes', () => {
  it('shows a not-found message for unknown URLs', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding())] });
    const harness = await RouterTestingHarness.create('/nope/at/all');
    expect(text(harness.routeNativeElement!.querySelector('.error-section .strong'))).toBe('Page not found.');
  });
});
