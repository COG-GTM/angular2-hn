import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(() => {
    (window as unknown as { ga: () => void }).ga = jasmine.createSpy('ga');
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])],
    });
  });

  it('renders the header, router outlet and footer with the current theme', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-header .header-nav')).not.toBeNull();
    expect(el.querySelector('router-outlet')).not.toBeNull();
    expect(el.querySelector('app-footer')!.children.length).toBeGreaterThan(0);
    expect(el.firstElementChild!.className).toBe(fixture.componentInstance.settings.theme);
  });
});
