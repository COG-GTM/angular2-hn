import { TestBed } from '@angular/core/testing';
import { text } from '../../testing';
import { Footer } from './footer';

describe('Footer', () => {
  it('links to the project on GitHub in a new tab', async () => {
    const fixture = TestBed.createComponent(Footer);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(text(el.querySelector('#footer'))).toBe('Show this project some ❤ on GitHub');
    const link = el.querySelector('a')!;
    expect([link.getAttribute('href'), link.getAttribute('target'), link.getAttribute('rel')]).toEqual(['https://github.com/hdjirdeh/angular2-hn', '_blank', 'noopener']);
  });
});
