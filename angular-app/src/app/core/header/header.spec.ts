import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { stubMatchMedia, text } from '../../testing';
import { Header } from './header';

@Component({ template: '' })
class Blank {}

async function setup(path = '/news/1') {
  stubMatchMedia();
  vi.stubGlobal('scrollTo', vi.fn());
  TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', component: Blank }])] });
  const harness = await RouterTestingHarness.create(path);
  const fixture = TestBed.createComponent(Header);
  await fixture.whenStable();
  return { el: fixture.nativeElement as HTMLElement, fixture, harness, router: TestBed.inject(Router) };
}

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('Header', () => {
  it('renders the home link, logo and feed nav in order', async () => {
    const { el } = await setup();
    expect(el.querySelector('a.home-link')!.getAttribute('href')).toBe('/news/1');
    expect(el.querySelector('img.logo')!.getAttribute('src')).toBe('/assets/images/logo.svg');
    const links = [...el.querySelectorAll('.header-nav a')].map((a) => [text(a), a.getAttribute('href')]);
    expect(links).toEqual([['new', '/newest/1'], ['show', '/show/1'], ['ask', '/ask/1'], ['jobs', '/jobs/1']]);
    expect(text(el.querySelector('.header-nav'))).toBe('new | show | ask | jobs');
  });

  it('marks the current feed active and scrolls to top on nav clicks', async () => {
    const { el, fixture, router } = await setup('/show/1');
    expect(text(el.querySelector('.header-nav a.active'))).toBe('show');
    (el.querySelectorAll('.header-nav a')[2] as HTMLElement).click();
    await fixture.whenStable();
    expect(router.url).toBe('/ask/1');
    expect(text(el.querySelector('.header-nav a.active'))).toBe('ask');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    (el.querySelector('a.home-link') as HTMLElement).click();
    await fixture.whenStable();
    expect(router.url).toBe('/news/1');
    expect(el.querySelector('.header-nav a.active')).toBeNull();
    expect(window.scrollTo).toHaveBeenCalledTimes(2);
  });

  it('opens the settings popup with the cog and closes it with ×', async () => {
    const { el, fixture } = await setup();
    expect(el.querySelector('.popup')).toBeNull();
    (el.querySelector('img.settings') as HTMLElement).click();
    await fixture.whenStable();
    expect(text(el.querySelector('.popup h1'))).toBe('Settings');
    (el.querySelector('.popup .close') as HTMLElement).click();
    await fixture.whenStable();
    expect(el.querySelector('.popup')).toBeNull();
  });
});
