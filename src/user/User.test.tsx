import { screen } from '@testing-library/react';

import { mockFetch, sampleUser } from '../test/fixtures';
import { renderAt } from '../test/render';

describe('User', () => {
    it('renders a profile with sanitized about text', async () => {
        const fetchSpy = mockFetch(() => ({ body: sampleUser }));
        const { container } = renderAt('/user/alice');
        expect(await screen.findByText('1234 ★')).toBeInTheDocument();
        expect(screen.getByText('Created 10 years ago')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'site' })).toBeInTheDocument();
        expect(container.querySelector('script')).toBeNull();
        expect(fetchSpy.mock.calls[0][0]).toBe('https://api.hnpwa.com/v0/user/alice.json');
    });

    it('strips forms and inline styles from about text', async () => {
        mockFetch(() => ({
            body: { ...sampleUser, about: '<form action="https://evil.test"><input name="pw"></form><p style="position:fixed">x</p>' },
        }));
        const { container } = renderAt('/user/alice');
        await screen.findByText('1234 ★');
        expect(container.querySelector('form, input, [style*="fixed"]')).toBeNull();
    });

    it('shows an error for unknown users', async () => {
        mockFetch(() => ({ status: 404, body: {} }));
        renderAt('/user/nobody');
        expect(await screen.findByText('Could not load user nobody.')).toBeInTheDocument();
    });
});
