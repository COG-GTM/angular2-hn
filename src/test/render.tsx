import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';

import { routes } from '../routes';
import { SettingsProvider } from '../shared/settings/SettingsProvider';

export function renderAt(path: string) {
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    const result = render(
        <SettingsProvider>
            <RouterProvider router={router} />
        </SettingsProvider>
    );
    return { ...result, router };
}
