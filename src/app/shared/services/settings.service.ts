import { Injectable, OnDestroy, signal } from '@angular/core';

import { Settings } from '../models/settings';

@Injectable({
  providedIn: 'root'
})
export class SettingsService implements OnDestroy {
  private readonly _settings = signal<Settings>({
    showSettings : false,
    openLinkInNewTab: localStorage.getItem("openLinkInNewTab") ? JSON.parse(localStorage.getItem("openLinkInNewTab")) : false,
    theme: 'default',
    titleFontSize: localStorage.getItem("titleFontSize") ? localStorage.getItem("titleFontSize") : '16',
    listSpacing: localStorage.getItem("listSpacing") ? localStorage.getItem("listSpacing") : '0',
  });
  readonly settings = this._settings.asReadonly();

  darkColorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');

  constructor() {
    this.subscribeToSystemPreferredColorScheme();
    this.initTheme();
  }

  ngOnDestroy() {
    this.unSubscribeToSystemPrefferedColorScheme();
  }

  handleSystemPreferredColorSchemeChange(event: MediaQueryListEvent) {
    this.setTheme(event.matches ? 'night' : 'default');
  }

  private onColorSchemeChange = (event: MediaQueryListEvent) => this.handleSystemPreferredColorSchemeChange(event);

  subscribeToSystemPreferredColorScheme() {
    this.darkColorSchemeMedia.addEventListener(
      'change',
      this.onColorSchemeChange
    );
  }

  initTheme() {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      this._settings.update(s => ({ ...s, theme: savedTheme }));
    } else {
      this.darkColorSchemeMedia.dispatchEvent(
        new MediaQueryListEvent('change', {
          media: this.darkColorSchemeMedia.media,
          matches: this.darkColorSchemeMedia.matches
        })
      );
    }
  }

  unSubscribeToSystemPrefferedColorScheme() {
    this.darkColorSchemeMedia.removeEventListener(
      'change',
      this.onColorSchemeChange
    );
  }

  toggleSettings() {
    this._settings.update(s => ({ ...s, showSettings: !s.showSettings }));
  }

  toggleOpenLinksInNewTab() {
    this._settings.update(s => ({ ...s, openLinkInNewTab: !s.openLinkInNewTab }));
    localStorage.setItem("openLinkInNewTab", JSON.stringify(this._settings().openLinkInNewTab));
  }

  setTheme(theme: string) {
    this._settings.update(s => ({ ...s, theme }));
    localStorage.setItem("theme", theme);
  }

  setFont(titleFontSize: string) {
    this._settings.update(s => ({ ...s, titleFontSize }));
    localStorage.setItem("titleFontSize", titleFontSize);
  }

  setSpacing(listSpacing: string) {
    this._settings.update(s => ({ ...s, listSpacing }));
    localStorage.setItem("listSpacing", listSpacing);
  }
}
