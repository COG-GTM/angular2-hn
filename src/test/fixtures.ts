import type { Story, User } from '../shared/models';

export function makeStory(overrides: Partial<Story> = {}): Story {
    return {
        id: 1,
        title: 'Example story',
        points: 42,
        user: 'alice',
        time: 0,
        time_ago: '2 hours ago',
        type: 'link',
        url: 'https://example.com/post',
        domain: 'example.com',
        comments: [],
        comments_count: 3,
        ...overrides,
    };
}

export const sampleUser: User = {
    id: 'alice',
    created_time: 0,
    created: '10 years ago',
    karma: 1234,
    about: '<p>Hello <script>alert(1)</script><a href="https://example.com">site</a></p>',
};

export function mockFetch(handler: (url: string) => { status?: number; body: unknown }) {
    return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
        const { status = 200, body } = handler(String(input));
        return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
    });
}
