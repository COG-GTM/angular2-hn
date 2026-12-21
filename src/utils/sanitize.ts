import DOMPurify from 'dompurify';

// Angular's [innerHTML] sanitized API HTML; React's dangerouslySetInnerHTML does not.
// Angular's sanitizer also dropped styles and form controls, which DOMPurify keeps by default.
const FORBID_TAGS = ['style', 'form', 'input', 'button', 'textarea', 'select', 'option'];

export function sanitizedHtml(html: string | undefined): { __html: string } {
    return { __html: DOMPurify.sanitize(html ?? '', { FORBID_TAGS, FORBID_ATTR: ['style'] }) };
}
