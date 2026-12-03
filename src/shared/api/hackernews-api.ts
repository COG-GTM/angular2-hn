import type { FeedType, PollResult, Story, User } from '../models';

export const HN_API_URL = 'https://node-hnapi.herokuapp.com';
// node-hnapi no longer serves /user/:id, so profiles come from HNPWA.
export const HNPWA_API_URL = 'https://api.hnpwa.com/v0';

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
    const res = await fetch(url, { signal });
    if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}: ${url}`);
    }
    const data = await res.json();
    if (data === null || (typeof data === 'object' && 'error' in data)) {
        throw new Error(`Not found: ${url}`);
    }
    return data as T;
}

export function fetchFeed(feedType: FeedType, page: number, signal?: AbortSignal): Promise<Story[]> {
    return getJson<Story[]>(`${HN_API_URL}/${feedType}?page=${page}`, signal);
}

export function fetchItemContent(id: number, signal?: AbortSignal): Promise<Story> {
    return getJson<Story>(`${HN_API_URL}/item/${id}`, signal);
}

export function fetchPollContent(id: number, signal?: AbortSignal): Promise<PollResult> {
    return getJson<PollResult>(`${HN_API_URL}/item/${id}`, signal);
}

export function fetchUser(id: string, signal?: AbortSignal): Promise<User> {
    return getJson<User>(`${HNPWA_API_URL}/user/${encodeURIComponent(id)}.json`, signal);
}
