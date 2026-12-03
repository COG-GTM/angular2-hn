import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { fetchItemContent, fetchPollContent } from '../shared/api/hackernews-api';
import { ErrorMessage } from '../shared/components/ErrorMessage';
import { HtmlContent } from '../shared/components/HtmlContent';
import { Loader } from '../shared/components/Loader';
import type { Story } from '../shared/models';
import { useSettings } from '../shared/settings/useSettings';
import { formatComments, hasExternalUrl, linkTargetProps } from '../shared/utils/format';
import { Comment } from './Comment';
import './ItemDetails.scss';

export default function ItemDetails() {
    const itemId = Number(useParams().id);
    const navigate = useNavigate();
    const { settings } = useSettings();
    const [item, setItem] = useState<Story | null>(null);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        fetchItemContent(itemId, signal).then(
            (story) => {
                if (story.type === 'poll' && story.poll) {
                    story = { ...story, poll: [...story.poll], poll_votes_count: 0 };
                    story.poll!.forEach((_, i) => {
                        fetchPollContent(story.id + i + 1, signal).then(
                            (pollResult) =>
                                setItem((current) => {
                                    if (!current || current.id !== story.id || !current.poll) {
                                        return current;
                                    }
                                    const poll = [...current.poll];
                                    poll[i] = pollResult;
                                    const votes = (current.poll_votes_count ?? 0) + pollResult.points;
                                    return { ...current, poll, poll_votes_count: votes };
                                }),
                            () => undefined
                        );
                    });
                }
                setItem(story);
            },
            () => {
                if (!signal.aborted) {
                    setErrorMessage('Could not load item comments.');
                }
            }
        );
        return () => controller.abort();
    }, [itemId]);

    if (!item) {
        return (
            <div className="hn-item-details main-content">
                {errorMessage ? <ErrorMessage message={errorMessage} /> : <Loader />}
            </div>
        );
    }

    const isJob = item.type === 'job';
    const hasUrl = hasExternalUrl(item.url);
    const targetProps = linkTargetProps(settings.openLinkInNewTab);
    const titleLink = hasUrl ? (
        <a className="title" href={item.url} {...targetProps}>
            {` ${item.title} `}
        </a>
    ) : (
        <Link className="title" to={`/item/${item.id}`}>
            {` ${item.title} `}
        </Link>
    );

    return (
        <div className="hn-item-details main-content">
            <div className="item">
                <div className="mobile item-header">
                    <p className="title-block">
                        <span className="back-button" onClick={() => navigate(-1)}></span>
                        {titleLink}
                    </p>
                </div>
                <div className={item.comments_count > 0 || isJob ? 'laptop item-header' : 'laptop'}>
                    <p>
                        {titleLink}
                        {hasUrl && item.domain && <span className="domain">({item.domain})</span>}
                    </p>
                    <div className="subtext">
                        {!isJob && (
                            <span>
                                {` ${item.points} points by `}
                        <Link to={`/user/${item.user}`}>{item.user}</Link>
                            </span>
                        )}
                        <span className={isJob ? undefined : 'item-details'}>
                            {` ${item.time_ago} `}
                            {!isJob && (
                                <span>
                                    {' | '}
                                    <Link to={`/item/${item.id}`}>{` ${formatComments(item.comments_count)} `}</Link>
                                </span>
                            )}
                        </span>
                    </div>
                </div>
                {item.type === 'poll' && item.poll && (
                    <div className="pollResults">
                        {item.poll.map((pollResult, i) => (
                            <div key={i} className="pollContent">
                                <HtmlContent html={pollResult.content} />
                                <div className="subtext">{pollResult.points} points</div>
                                <div
                                    className="pollBar"
                                    style={{ width: `${(pollResult.points / (item.poll_votes_count ?? 0)) * 100}%` }}
                                ></div>
                            </div>
                        ))}
                    </div>
                )}
                <HtmlContent as="p" className="subject" html={item.content} />
                <ul className="comment-list">
                    {(item.comments ?? []).map((comment) => (
                        <li key={comment.id}>
                            <Comment comment={comment} />
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
