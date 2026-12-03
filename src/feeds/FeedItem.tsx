import { Link } from 'react-router';

import type { Story } from '../shared/models';
import { useSettings } from '../shared/settings/useSettings';
import { formatComments, hasExternalUrl, linkTargetProps } from '../shared/utils/format';
import './FeedItem.scss';

export function FeedItem({ item }: { item: Story }) {
    const { settings } = useSettings();
    const isJob = item.type === 'job';
    const titleStyle = { fontSize: `${settings.titleFontSize}px` };

    return (
        <div className="hn-item" style={{ marginBottom: `${settings.listSpacing}px` }}>
            {hasExternalUrl(item.url) ? (
                <p>
                    <a className="title" style={titleStyle} href={item.url} {...linkTargetProps(settings.openLinkInNewTab)}>
                        {` ${item.title} `}
                    </a>
                    {item.domain && <span className="domain">({item.domain})</span>}
                </p>
            ) : (
                <p>
                    <Link className="title" style={titleStyle} to={`/item/${item.id}`}>
                        {` ${item.title} `}
                    </Link>
                </p>
            )}
            <div className="subtext-palm">
                {!isJob && (
                    <div className="details">
                        <span className="name">
                            <Link to={`/user/${item.user}`}>{item.user}</Link>
                        </span>
                        <span className="right">{item.points} ★</span>
                    </div>
                )}
                <div className="details">
                    {item.time_ago}
                    {!isJob && (
                        <Link to={`/item/${item.id}`} className="comment-number">
                            {' '}
                            • {formatComments(item.comments_count)}
                        </Link>
                    )}
                </div>
            </div>
            <div className="subtext-laptop">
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
    );
}
