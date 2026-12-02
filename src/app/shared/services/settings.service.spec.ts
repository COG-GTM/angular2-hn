import { TestBed } from '@angular/core/testing';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => localStorage.clear());

  it('starts with defaults', () => {
    const service = TestBed.inject(SettingsService);
    expect(service.settings.showSettings).toBe(false);
    expect(service.settings.openLinkInNewTab).toBe(false);
    expect(service.settings.titleFontSize).toBe('16');
    expect(service.settings.listSpacing).toBe('0');
  });

  it('persists preferences to localStorage', () => {
    const service = TestBed.inject(SettingsService);
    service.setTheme('night');
    service.setFont('20');
    service.setSpacing('8');
    service.toggleOpenLinksInNewTab();
    expect(localStorage.getItem('theme')).toBe('night');
    expect(localStorage.getItem('titleFontSize')).toBe('20');
    expect(localStorage.getItem('listSpacing')).toBe('8');
    expect(localStorage.getItem('openLinkInNewTab')).toBe('true');
  });

  it('restores a saved theme', () => {
    localStorage.setItem('theme', 'amoledblack');
    const service = TestBed.inject(SettingsService);
    expect(service.settings.theme).toBe('amoledblack');
  });

  it('toggles the settings panel', () => {
    const service = TestBed.inject(SettingsService);
    service.toggleSettings();
    expect(service.settings.showSettings).toBe(true);
  });
});
