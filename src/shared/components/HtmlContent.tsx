import DOMPurify from 'dompurify';
import type { ElementType, HTMLAttributes } from 'react';

interface HtmlContentProps extends HTMLAttributes<HTMLElement> {
    as?: ElementType;
    html: string | undefined;
}

// Mirror Angular's sanitizer: no form controls or inline styles in API-provided HTML.
const SANITIZE_CONFIG = {
    FORBID_TAGS: ['form', 'input', 'button', 'textarea', 'select', 'option', 'style'],
    FORBID_ATTR: ['style'],
};

export function HtmlContent({ as: Tag = 'div', html, ...rest }: HtmlContentProps) {
    return <Tag {...rest} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html ?? '', SANITIZE_CONFIG) }} />;
}
