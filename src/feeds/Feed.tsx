import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';

import { fetchFeed } from '../shared/api/hackernews-api';
import { ErrorMessage } from '../shared/components/ErrorMessage';
import { Loader } from '../shared/components/Loader';
import type { FeedType, Story } from '../shared/models';
import { FeedItem } from './FeedItem';
import './Feed.scss';

const PAGE_SIZE = 30;

interface LoadedPage {
    items: Story[];
    page: number;
}

export function Feed({ feedType }: { feedType: FeedType }) {
    const pageNum = Number(useParams().page) || 1;
    const [loaded, setLoaded] = useState<LoadedPage | null>(null);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        fetchFeed(feedType, pageNum, controller.signal).then(
            (items) => {
                setLoaded({ items, page: pageNum });
                window.scrollTo(0, 0);
            },
            () => {
                if (!controller.signal.aborted) {
                    setErrorMessage(`Could not load ${feedType} stories.`);
                }
            }
        );
        return () => controller.abort();
    }, [feedType, pageNum]);

    if (!loaded) {
        return (
            <div className="hn-feed main-content">
                {errorMessage ? <ErrorMessage message={errorMessage} /> : <Loader />}
            </div>
        );
    }

    const { items, page } = loaded;
    const listStart = (page - 1) * PAGE_SIZE + 1;

    return (
        <div className="hn-feed main-content">
            <div>
                {feedType === 'jobs' && (
                    <p className="job-header">
                        These are jobs at startups that were funded by Y Combinator. You can also get a job at a YC
                        startup through <a href="https://triplebyte.com/?ref=yc_jobs">Triplebyte</a>.
                    </p>
                )}
                <ol className={feedType !== 'jobs' ? 'list-margin' : undefined} start={listStart}>
                    {items.map((item) => (
                        <li key={item.id} className="post">
                            <FeedItem item={item} />
                        </li>
                    ))}
                </ol>
                <div className="nav">
                    {listStart !== 1 && (
                        <Link to={`/${feedType}/${page - 1}`} className="prev">
                            ‹ Prev
                        </Link>
                    )}
                    {items.length === PAGE_SIZE && (
                        <Link to={`/${feedType}/${page + 1}`} className="more">
                            More ›
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
