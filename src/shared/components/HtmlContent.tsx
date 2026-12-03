import DOMPurify from 'dompurify';
import type { ElementType, HTMLAttributes } from 'react';

interface HtmlContentProps extends HTMLAttributes<HTMLElement> {
    as?: ElementType;
    html: string | undefined;
}

export function HtmlContent({ as: Tag = 'div', html, ...rest }: HtmlContentProps) {
    return <Tag {...rest} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html ?? '') }} />;
}
