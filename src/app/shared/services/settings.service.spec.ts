import { TestBed } from '@angular/core/testing';

import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [SettingsService] });
  });

  afterEach(() => localStorage.clear());

  it('starts with the default reading preferences', () => {
    const service: SettingsService = TestBed.inject(SettingsService);
    expect(service.settings.showSettings).toBe(false);
    expect(service.settings.openLinkInNewTab).toBe(false);
    expect(service.settings.titleFontSize).toBe('16');
    expect(service.settings.listSpacing).toBe('0');
  });

  it('toggles the settings panel', () => {
    const service: SettingsService = TestBed.inject(SettingsService);
    service.toggleSettings();
    expect(service.settings.showSettings).toBe(true);
    service.toggleSettings();
    expect(service.settings.showSettings).toBe(false);
  });

  it('persists open-in-new-tab, theme, headline size and list spacing', () => {
    const service: SettingsService = TestBed.inject(SettingsService);
    service.toggleOpenLinksInNewTab();
    service.setTheme('night');
    service.setFont('20');
    service.setSpacing('12');

    expect(localStorage.getItem('openLinkInNewTab')).toBe('true');
    expect(localStorage.getItem('theme')).toBe('night');
    expect(localStorage.getItem('titleFontSize')).toBe('20');
    expect(localStorage.getItem('listSpacing')).toBe('12');
  });

  it('restores a saved theme instead of following the system scheme', () => {
    localStorage.setItem('theme', 'amoledblack');
    const service: SettingsService = TestBed.inject(SettingsService);
    expect(service.settings.theme).toBe('amoledblack');
  });
});
