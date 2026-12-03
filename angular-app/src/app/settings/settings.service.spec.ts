import { TestBed } from '@angular/core/testing';
import { stubMatchMedia } from '../testing';
import { SettingsService } from './settings.service';

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('SettingsService', () => {
  it('has the original defaults and saves the system theme', () => {
    stubMatchMedia(false);
    const s = TestBed.inject(SettingsService);
    expect([s.showSettings(), s.openLinkInNewTab(), s.theme(), s.titleFontSize(), s.listSpacing()]).toEqual([false, false, 'default', '16', '0']);
    expect(localStorage.getItem('theme')).toBe('default');
  });

  it('follows the system dark scheme when no theme is saved, and its changes', () => {
    const emit = stubMatchMedia(true);
    const s = TestBed.inject(SettingsService);
    expect(s.theme()).toBe('night');
    emit(false);
    expect(s.theme()).toBe('default');
    expect(localStorage.getItem('theme')).toBe('default');
  });

  it('reads and writes the same localStorage keys', () => {
    stubMatchMedia(true);
    localStorage.setItem('theme', 'amoledblack');
    localStorage.setItem('openLinkInNewTab', 'true');
    localStorage.setItem('titleFontSize', '20');
    localStorage.setItem('listSpacing', '5');
    const s = TestBed.inject(SettingsService);
    expect([s.theme(), s.openLinkInNewTab(), s.titleFontSize(), s.listSpacing()]).toEqual(['amoledblack', true, '20', '5']);
    s.toggleOpenLinksInNewTab();
    s.setTheme('night');
    s.setFont('18');
    s.setSpacing('2');
    s.toggleSettings();
    expect([s.theme(), s.openLinkInNewTab(), s.titleFontSize(), s.listSpacing(), s.showSettings()]).toEqual(['night', false, '18', '2', true]);
    expect(['openLinkInNewTab', 'theme', 'titleFontSize', 'listSpacing'].map((k) => localStorage.getItem(k))).toEqual(['false', 'night', '18', '2']);
  });
});
