import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';

import { Footer } from './core/Footer';
import { Header } from './core/Header';
import { useSettings } from './shared/settings/useSettings';
import './App.scss';

declare global {
    interface Window {
        ga?: (...args: unknown[]) => void;
    }
}

export function App() {
    const { settings } = useSettings();
    const { pathname, search, hash } = useLocation();

    useEffect(() => {
        window.ga?.('set', 'page', pathname + search + hash);
        window.ga?.('send', 'pageview');
    }, [pathname, search, hash]);

    return (
        <div className={settings.theme}>
            <div className="body-cover"></div>
            <div className="wrapper">
                <Header />
                <Outlet />
                <Footer />
            </div>
        </div>
    );
}
