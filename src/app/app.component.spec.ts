import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { AppComponent } from './app.component';
import { CoreModule } from './core/core.module';

@Component({
    template: '',
    standalone: false
})
class BlankComponent {}

describe('AppComponent', () => {
  beforeEach(() => {
    (window as any).ga = jasmine.createSpy('ga');
    localStorage.setItem('theme', 'night');
    TestBed.configureTestingModule({
      imports: [CoreModule, RouterTestingModule.withRoutes([{ path: 'news/:page', component: BlankComponent }])],
      declarations: [AppComponent, BlankComponent],
    });
  });

  afterEach(() => localStorage.clear());

  it('applies the saved theme and renders the shell', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('div').className).toBe('night');
    expect(el.querySelector('app-header')).not.toBeNull();
    expect(el.querySelector('app-footer')).not.toBeNull();
  });

  it('reports page views to analytics on navigation', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.ngZone.run(() => TestBed.inject(Router).navigateByUrl('/news/1'));
    expect((window as any).ga).toHaveBeenCalledWith('set', 'page', '/news/1');
    expect((window as any).ga).toHaveBeenCalledWith('send', 'pageview');
  });

  it('toggles the settings panel from the header', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('img.settings') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('app-settings')).not.toBeNull();
  });
});
