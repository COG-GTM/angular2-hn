import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Location } from '@angular/common';
import { Subject, of, throwError } from 'rxjs';
import { HackerNewsApiService } from '../../api/hn-api.service';
import { User as HnUser } from '../../api/types';
import { text } from '../../testing';
import { User } from './user';

@Component({ template: '<p>news page</p>' })
class News {}

const pg: HnUser = {
  id: 'pg', created_time: 1160418092, created: '19 years ago', karma: 157316,
  about: 'Bug fixer. <a href="https://example.com">site</a><pre>code</pre>',
};
const fetchUser = vi.fn();

async function setup(entries: string[]) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'user/:id', component: User }, { path: 'news/1', component: News }], withComponentInputBinding()),
      { provide: HackerNewsApiService, useValue: { fetchUser } },
    ],
  });
  const harness = await RouterTestingHarness.create();
  for (const url of entries) await harness.navigateByUrl(url);
  return { harness, el: harness.fixture.nativeElement as HTMLElement };
}

afterEach(() => fetchUser.mockReset());

describe('User', () => {
  it('shows the loader while the profile loads', async () => {
    fetchUser.mockReturnValue(new Subject());
    const { el } = await setup(['/user/pg']);
    expect(el.querySelector('.hn-user .loader')).not.toBeNull();
    expect(fetchUser).toHaveBeenCalledWith('pg');
  });

  it('renders id, karma, created and about as HTML', async () => {
    fetchUser.mockReturnValue(of(pg));
    const { el } = await setup(['/user/pg']);
    expect(text(el.querySelector('.main-details .right'))).toBe('157316 ★');
    expect(text(el.querySelector('.main-details .name'))).toBe('pg');
    expect(text(el.querySelector('.main-details .age'))).toBe('Created 19 years ago');
    expect(text(el.querySelector('.mobile.item-header .title-block'))).toBe('Profile: pg');
    expect(el.querySelector('.other-details a')!.getAttribute('href')).toBe('https://example.com');
    expect(text(el.querySelector('.other-details pre'))).toBe('code');
    expect(el.querySelector('.loader')).toBeNull();
  });

  it('omits the about block when about is empty', async () => {
    fetchUser.mockReturnValue(of({ ...pg, about: '' }));
    const { el } = await setup(['/user/pg']);
    expect(el.querySelector('.other-details')).toBeNull();
  });

  it('shows the error message when the user cannot be loaded', async () => {
    fetchUser.mockReturnValue(throwError(() => new Error('boom')));
    const { el } = await setup(['/user/nobody-here']);
    expect(text(el.querySelector('.error-section .strong'))).toBe('Could not load user nobody-here.');
  });

  it('the back button goes back in history, also from the keyboard', async () => {
    fetchUser.mockReturnValue(of(pg));
    const { el } = await setup(['/user/pg']);
    const back = vi.spyOn(TestBed.inject(Location), 'back');
    (el.querySelector('[aria-label=Back]') as HTMLElement).click();
    el.querySelector('[aria-label=Back]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    el.querySelector('[aria-label=Back]')!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    expect(back).toHaveBeenCalledTimes(3);
  });

  it('reloads when the route id changes and ignores a late response for the previous id', async () => {
    const pgResponse = new Subject<HnUser>();
    fetchUser.mockImplementation((id: string) => (id === 'pg' ? pgResponse : of({ ...pg, id })));
    const { harness, el } = await setup(['/user/pg']);
    await harness.navigateByUrl('/user/dang');
    expect(text(el.querySelector('.title-block'))).toBe('Profile: dang');
    expect(pgResponse.observed).toBe(false);
    pgResponse.next(pg);
    await harness.fixture.whenStable();
    expect(text(el.querySelector('.title-block'))).toBe('Profile: dang');
  });

  it('strips unsafe markup from about', async () => {
    fetchUser.mockReturnValue(of({ ...pg, about: '<img src="x" onerror="alert(1)">ok<script>alert(2)</script>' }));
    const { el } = await setup(['/user/pg']);
    const about = el.querySelector('.other-details p')!;
    expect(about.innerHTML).not.toMatch(/onerror|<script/);
    expect(text(about)).toBe('ok');
  });
});
