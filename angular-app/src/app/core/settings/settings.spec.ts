import { TestBed } from '@angular/core/testing';
import { SettingsService } from '../../settings/settings.service';
import { stubMatchMedia, text } from '../../testing';
import { Settings } from './settings';

async function open() {
  stubMatchMedia();
  const fixture = TestBed.createComponent(Settings);
  await fixture.whenStable();
  return { el: fixture.nativeElement as HTMLElement, fixture, settings: TestBed.inject(SettingsService) };
}

const input = (el: HTMLElement, selector: string) => el.querySelector(selector) as HTMLInputElement;

beforeEach(() => localStorage.setItem('theme', 'default'));
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('Settings', () => {
  it('shows the sections and reflects current settings', async () => {
    localStorage.setItem('theme', 'night');
    localStorage.setItem('openLinkInNewTab', 'true');
    localStorage.setItem('titleFontSize', '20');
    localStorage.setItem('listSpacing', '4');
    const { el } = await open();
    expect(text(el.querySelector('#popup1.overlay .popup h1'))).toBe('Settings');
    expect([...el.querySelectorAll('.popup h2')].map(text)).toEqual(['Links', 'Select a theme', 'Change Font']);
    expect(input(el, 'input[type=checkbox]').checked).toBe(true);
    expect(input(el, 'input[value=night]').checked).toBe(true);
    expect(input(el, 'input[min="1"]').value).toBe('20');
    expect(input(el, 'input[min="0"]').value).toBe('4');
  });

  it('updates and persists every setting', async () => {
    const { el, fixture, settings } = await open();
    input(el, 'input[type=checkbox]').click();
    input(el, 'input[value=amoledblack]').click();
    const font = input(el, 'input[min="1"]');
    font.value = '22';
    font.dispatchEvent(new Event('input'));
    const spacing = input(el, 'input[min="0"]');
    spacing.value = '12';
    spacing.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect([settings.openLinkInNewTab(), settings.theme(), settings.titleFontSize(), settings.listSpacing()]).toEqual([true, 'amoledblack', '22', '12']);
    expect(input(el, 'input[value=amoledblack]').checked).toBe(true);
    expect(['openLinkInNewTab', 'theme', 'titleFontSize', 'listSpacing'].map((k) => localStorage.getItem(k))).toEqual(['true', 'amoledblack', '22', '12']);
  });

  it('closes with ×', async () => {
    const { el, settings } = await open();
    settings.toggleSettings();
    (el.querySelector('.close') as HTMLElement).click();
    expect(settings.showSettings()).toBe(false);
  });
});
