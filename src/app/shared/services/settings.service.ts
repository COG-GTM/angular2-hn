import { Injectable, OnDestroy, signal } from '@angular/core';

import { Settings } from '../models/settings';

@Injectable({
  providedIn: 'root',
})
export class SettingsService implements OnDestroy {
  private readonly state = signal<Settings>({
    showSettings: false,
    openLinkInNewTab: localStorage.getItem('openLinkInNewTab')
      ? JSON.parse(localStorage.getItem('openLinkInNewTab')!)
      : false,
    theme: 'default',
    titleFontSize: localStorage.getItem('titleFontSize') || '16',
    listSpacing: localStorage.getItem('listSpacing') || '0',
  });
  readonly settings = this.state.asReadonly();

  private readonly darkColorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
  private readonly onSystemColorSchemeChange = (event: MediaQueryListEvent) =>
    this.setTheme(event.matches ? 'night' : 'default');

  constructor() {
    this.darkColorSchemeMedia.addEventListener('change', this.onSystemColorSchemeChange);
    this.initTheme();
  }

  ngOnDestroy() {
    this.darkColorSchemeMedia.removeEventListener('change', this.onSystemColorSchemeChange);
  }

  initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.state.update(s => ({ ...s, theme: savedTheme }));
    } else {
      this.darkColorSchemeMedia.dispatchEvent(
        new MediaQueryListEvent('change', {
          media: this.darkColorSchemeMedia.media,
          matches: this.darkColorSchemeMedia.matches,
        })
      );
    }
  }

  toggleSettings() {
    this.state.update(s => ({ ...s, showSettings: !s.showSettings }));
  }

  toggleOpenLinksInNewTab() {
    this.state.update(s => ({ ...s, openLinkInNewTab: !s.openLinkInNewTab }));
    localStorage.setItem('openLinkInNewTab', JSON.stringify(this.state().openLinkInNewTab));
  }

  setTheme(theme: string) {
    this.state.update(s => ({ ...s, theme }));
    localStorage.setItem('theme', theme);
  }

  setFont(titleFontSize: string) {
    this.state.update(s => ({ ...s, titleFontSize }));
    localStorage.setItem('titleFontSize', titleFontSize);
  }

  setSpacing(listSpacing: string) {
    this.state.update(s => ({ ...s, listSpacing }));
    localStorage.setItem('listSpacing', listSpacing);
  }
}
