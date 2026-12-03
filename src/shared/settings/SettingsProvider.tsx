import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Settings } from '../models';
import { SettingsContext } from './SettingsContext';

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

function systemTheme(): string {
    return window.matchMedia(DARK_SCHEME_QUERY).matches ? 'night' : 'default';
}

function loadSettings(): Settings {
    const openLinkInNewTab = localStorage.getItem('openLinkInNewTab');
    return {
        showSettings: false,
        openLinkInNewTab: openLinkInNewTab ? JSON.parse(openLinkInNewTab) : false,
        theme: localStorage.getItem('theme') || systemTheme(),
        titleFontSize: localStorage.getItem('titleFontSize') || '16',
        listSpacing: localStorage.getItem('listSpacing') || '0',
    };
}

export function SettingsProvider({ children }: { children: ReactNode }) {
    const [settings, setSettings] = useState<Settings>(loadSettings);

    const setTheme = useCallback((theme: string) => {
        localStorage.setItem('theme', theme);
        setSettings((s) => ({ ...s, theme }));
    }, []);

    useEffect(() => {
        const media = window.matchMedia(DARK_SCHEME_QUERY);
        if (!localStorage.getItem('theme')) {
            setTheme(media.matches ? 'night' : 'default');
        }
        const onChange = (event: MediaQueryListEvent) => setTheme(event.matches ? 'night' : 'default');
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, [setTheme]);

    const toggleSettings = useCallback(() => setSettings((s) => ({ ...s, showSettings: !s.showSettings })), []);

    const toggleOpenLinksInNewTab = useCallback(() => {
        setSettings((s) => {
            const openLinkInNewTab = !s.openLinkInNewTab;
            localStorage.setItem('openLinkInNewTab', JSON.stringify(openLinkInNewTab));
            return { ...s, openLinkInNewTab };
        });
    }, []);

    const setFont = useCallback((titleFontSize: string) => {
        localStorage.setItem('titleFontSize', titleFontSize);
        setSettings((s) => ({ ...s, titleFontSize }));
    }, []);

    const setSpacing = useCallback((listSpacing: string) => {
        localStorage.setItem('listSpacing', listSpacing);
        setSettings((s) => ({ ...s, listSpacing }));
    }, []);

    const value = useMemo(
        () => ({ settings, toggleSettings, toggleOpenLinksInNewTab, setTheme, setFont, setSpacing }),
        [settings, toggleSettings, toggleOpenLinksInNewTab, setTheme, setFont, setSpacing]
    );

    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
