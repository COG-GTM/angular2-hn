import { TestBed } from '@angular/core/testing';

import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(SettingsService);
  });

  afterEach(() => localStorage.clear());

  it('toggles the settings panel', () => {
    expect(service.settings.showSettings).toBeFalse();
    service.toggleSettings();
    expect(service.settings.showSettings).toBeTrue();
  });

  it('persists theme, font size and spacing to localStorage', () => {
    service.setTheme('night');
    service.setFont('20');
    service.setSpacing('5');
    expect(localStorage.getItem('theme')).toBe('night');
    expect(localStorage.getItem('titleFontSize')).toBe('20');
    expect(localStorage.getItem('listSpacing')).toBe('5');
  });

  it('persists the open-links-in-new-tab preference', () => {
    service.toggleOpenLinksInNewTab();
    expect(service.settings.openLinkInNewTab).toBeTrue();
    expect(localStorage.getItem('openLinkInNewTab')).toBe('true');
  });
});
