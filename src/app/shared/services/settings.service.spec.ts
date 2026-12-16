import { TestBed } from '@angular/core/testing';

import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);
  });

  afterEach(() => localStorage.clear());

  it('toggles the settings popup', () => {
    expect(service.settings().showSettings).toBe(false);
    service.toggleSettings();
    expect(service.settings().showSettings).toBe(true);
  });

  it('persists the selected theme', () => {
    service.setTheme('night');
    expect(service.settings().theme).toBe('night');
    expect(localStorage.getItem('theme')).toBe('night');
  });

  it('persists font size and list spacing', () => {
    service.setFont('20');
    service.setSpacing('5');
    expect(localStorage.getItem('titleFontSize')).toBe('20');
    expect(localStorage.getItem('listSpacing')).toBe('5');
  });

  it('persists the open-links-in-new-tab preference', () => {
    service.toggleOpenLinksInNewTab();
    expect(service.settings().openLinkInNewTab).toBe(true);
    expect(localStorage.getItem('openLinkInNewTab')).toBe('true');
  });
});
