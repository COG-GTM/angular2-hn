export function formatComments(count: number): string {
    if (count > 0) {
        return `${count} ${count === 1 ? 'comment' : 'comments'}`;
    }
    return 'discuss';
}

export function hasExternalUrl(url: string | undefined): boolean {
    return !!url && url.indexOf('http') === 0;
}

export function linkTargetProps(openLinkInNewTab: boolean) {
    return openLinkInNewTab ? { target: '_blank', rel: 'noopener' } : {};
}
