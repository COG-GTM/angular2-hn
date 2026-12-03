import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeStory, mockFetch } from '../test/fixtures';
import { renderAt } from '../test/render';

describe('Settings', () => {
    it('reads saved settings from localStorage', async () => {
        localStorage.setItem('theme', 'amoledblack');
        localStorage.setItem('titleFontSize', '20');
        localStorage.setItem('openLinkInNewTab', 'true');
        mockFetch(() => ({ body: [makeStory()] }));
        const { container } = renderAt('/news/1');
        const title = await screen.findByRole('link', { name: 'Example story' });
        expect(container.firstElementChild).toHaveClass('amoledblack');
        expect(title).toHaveStyle({ fontSize: '20px' });
        expect(title).toHaveAttribute('target', '_blank');
    });

    it('defaults to the system theme and persists changes', async () => {
        mockFetch(() => ({ body: [makeStory()] }));
        const { container } = renderAt('/news/1');
        const title = await screen.findByRole('link', { name: 'Example story' });
        expect(container.firstElementChild).toHaveClass('default');
        expect(title).not.toHaveAttribute('target');

        await userEvent.click(screen.getByAltText('Settings'));
        expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();

        await userEvent.click(screen.getByLabelText('Night'));
        expect(container.firstElementChild).toHaveClass('night');
        expect(localStorage.getItem('theme')).toBe('night');

        await userEvent.click(screen.getByRole('checkbox'));
        expect(localStorage.getItem('openLinkInNewTab')).toBe('true');
        expect(title).toHaveAttribute('target', '_blank');

        const spacing = screen.getByLabelText(/List spacing/);
        await userEvent.clear(spacing);
        await userEvent.type(spacing, '12');
        expect(localStorage.getItem('listSpacing')).toBe('12');

        await userEvent.click(screen.getByText('×'));
        expect(screen.queryByRole('heading', { name: 'Settings' })).not.toBeInTheDocument();
    });
});
