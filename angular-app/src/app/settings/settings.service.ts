import { DestroyRef, Injectable, inject, signal } from '@angular/core';

export type Theme = 'default' | 'night' | 'amoledblack';

export const STORAGE_KEYS = {
  theme: 'theme',
  openLinkInNewTab: 'openLinkInNewTab',
  titleFontSize: 'titleFontSize',
  listSpacing: 'listSpacing',
} as const;

export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

function systemTheme(): Theme {
  return window.matchMedia(DARK_SCHEME_QUERY).matches ? 'night' : 'default';
}

/** A saved theme wins, otherwise the system scheme is applied and saved. */
function initialTheme(): Theme {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) as Theme | null;
  const theme = savedTheme ?? systemTheme();
  if (!savedTheme) localStorage.setItem(STORAGE_KEYS.theme, theme);
  return theme;
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly _showSettings = signal(false);
  private readonly _theme = signal<Theme>(initialTheme());
  private readonly _openLinkInNewTab = signal<boolean>(JSON.parse(localStorage.getItem(STORAGE_KEYS.openLinkInNewTab) || 'false'));
  private readonly _titleFontSize = signal(localStorage.getItem(STORAGE_KEYS.titleFontSize) || '16');
  private readonly _listSpacing = signal(localStorage.getItem(STORAGE_KEYS.listSpacing) || '0');

  readonly showSettings = this._showSettings.asReadonly();
  readonly theme = this._theme.asReadonly();
  readonly openLinkInNewTab = this._openLinkInNewTab.asReadonly();
  readonly titleFontSize = this._titleFontSize.asReadonly();
  readonly listSpacing = this._listSpacing.asReadonly();

  constructor() {
    const media = window.matchMedia(DARK_SCHEME_QUERY);
    const onChange = (event: MediaQueryListEvent) => this.setTheme(event.matches ? 'night' : 'default');
    media.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => media.removeEventListener('change', onChange));
  }

  toggleSettings(): void {
    this._showSettings.update((show) => !show);
  }

  toggleOpenLinksInNewTab(): void {
    const openLinkInNewTab = !this._openLinkInNewTab();
    localStorage.setItem(STORAGE_KEYS.openLinkInNewTab, JSON.stringify(openLinkInNewTab));
    this._openLinkInNewTab.set(openLinkInNewTab);
  }

  setTheme(theme: Theme): void {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
    this._theme.set(theme);
  }

  setFont(titleFontSize: string): void {
    localStorage.setItem(STORAGE_KEYS.titleFontSize, titleFontSize);
    this._titleFontSize.set(titleFontSize);
  }

  setSpacing(listSpacing: string): void {
    localStorage.setItem(STORAGE_KEYS.listSpacing, listSpacing);
    this._listSpacing.set(listSpacing);
  }
}
