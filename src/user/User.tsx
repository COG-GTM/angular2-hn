import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { fetchUser } from '../shared/api/hackernews-api';
import { ErrorMessage } from '../shared/components/ErrorMessage';
import { HtmlContent } from '../shared/components/HtmlContent';
import { Loader } from '../shared/components/Loader';
import type { User as UserModel } from '../shared/models';
import './User.scss';

export default function User() {
    const userId = useParams().id ?? '';
    const navigate = useNavigate();
    const [user, setUser] = useState<UserModel | null>(null);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        fetchUser(userId, controller.signal).then(setUser, () => {
            if (!controller.signal.aborted) {
                setErrorMessage(`Could not load user ${userId}.`);
            }
        });
        return () => controller.abort();
    }, [userId]);

    if (!user) {
        return errorMessage ? <ErrorMessage message={errorMessage} /> : <Loader />;
    }

    return (
        <div className="hn-user profile">
            <div className="mobile item-header">
                <p className="title-block">
                    <span className="back-button" onClick={() => navigate(-1)}></span>
                    Profile: {user.id}
                </p>
            </div>
            <div className="main-details">
                <span className="name">{user.id}</span>
                <span className="right">{user.karma} ★</span>
                <p className="age">Created {user.created}</p>
            </div>
            {user.about && (
                <div className="other-details">
                    <HtmlContent as="p" html={user.about} />
                </div>
            )}
        </div>
    );
}
