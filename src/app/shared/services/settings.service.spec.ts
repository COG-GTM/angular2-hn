import { TestBed } from '@angular/core/testing';

import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('matchMedia', (media: string) => Object.assign(new EventTarget(), { media, matches: false }));
    vi.stubGlobal('MediaQueryListEvent', class extends Event {
      matches: boolean;
      constructor(type: string, init: { matches: boolean }) {
        super(type);
        this.matches = init.matches;
      }
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('restores saved preferences from localStorage', () => {
    localStorage.setItem('theme', 'night');
    localStorage.setItem('titleFontSize', '20');
    localStorage.setItem('openLinkInNewTab', 'true');
    const settings = TestBed.inject(SettingsService).settings();
    expect(settings.theme).toBe('night');
    expect(settings.titleFontSize).toBe('20');
    expect(settings.openLinkInNewTab).toBe(true);
  });

  it('persists changes', () => {
    const service = TestBed.inject(SettingsService);
    service.setTheme('amoledblack');
    service.setSpacing('8');
    service.toggleOpenLinksInNewTab();
    expect(localStorage.getItem('theme')).toBe('amoledblack');
    expect(localStorage.getItem('listSpacing')).toBe('8');
    expect(localStorage.getItem('openLinkInNewTab')).toBe('true');
  });
});
