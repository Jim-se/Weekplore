export const newsletterLogoWidth = { min: 80, max: 600, default: 280 } as const;
export interface NewsletterLogo {
    width: number;
    position: 'top' | 'bottom';
    url?: string;
}

export const defaultNewsletterLogo: NewsletterLogo = { width: newsletterLogoWidth.default, position: 'top' };
const logoPrefix = /^<!--weekplore-logo:(\d{1,3}):(top|bottom):([^<>]{0,6144}?)-->/;
const legacyLogoWidthPrefix = /^<!--weekplore-logo-width:(\d{1,3})-->/;

function validLogoWidth(width: number) {
    return Number.isInteger(width) && width >= newsletterLogoWidth.min && width <= newsletterLogoWidth.max
        ? width
        : newsletterLogoWidth.default;
}

export function normalizeNewsletterLogoUrl(value: unknown) {
    if (typeof value !== 'string' || value.length > 2048) return undefined;
    try {
        const url = new URL(value);
        if (url.protocol === 'https:' && !url.username && !url.password && url.href.length <= 2048) return url.href;
    } catch { return undefined; }
    return undefined;
}

// Keep the branding settings with the draft while keeping them out of the editor and rendered emails.
export function splitNewsletterBody(html: string) {
    const prefix = html.match(logoPrefix);
    if (prefix) {
        let url: string | undefined;
        try { url = normalizeNewsletterLogoUrl(decodeURIComponent(prefix[3])); }
        catch { /* An invalid URL falls back to the Weekplore logo. */ }
        const logo: NewsletterLogo = {
            width: validLogoWidth(Number(prefix[1])),
            position: prefix[2] === 'bottom' ? 'bottom' : 'top',
            ...(url ? { url } : {}),
        };
        return { body: html.slice(prefix[0].length), logo };
    }

    const legacy = html.match(legacyLogoWidthPrefix);
    return {
        body: legacy ? html.slice(legacy[0].length) : html,
        logo: {
            ...defaultNewsletterLogo,
            width: legacy ? validLogoWidth(Number(legacy[1])) : newsletterLogoWidth.default,
        },
    };
}

export function serializeNewsletterBody(body: string, logo: NewsletterLogo = defaultNewsletterLogo) {
    const width = validLogoWidth(logo.width);
    const url = normalizeNewsletterLogoUrl(logo.url);
    const position = logo.position === 'bottom' ? 'bottom' : 'top';
    if (!url && position === 'top') {
        return width === newsletterLogoWidth.default ? body : `<!--weekplore-logo-width:${width}-->${body}`;
    }
    return `<!--weekplore-logo:${width}:${position}:${encodeURIComponent(url || '')}-->${body}`;
}

export function newsletterLogoSrc(logo: NewsletterLogo, origin = 'https://weekplore.gr') {
    return normalizeNewsletterLogoUrl(logo.url) || `${origin}/images/newsletter-logo-cropped.png`;
}

export function renderNewsletterBody(body: string, logo: NewsletterLogo = defaultNewsletterLogo, origin?: string) {
    const src = newsletterLogoSrc(logo, origin).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    const isBottom = logo.position === 'bottom';
    const margin = isBottom ? '24px 0 0' : '0 0 20px';
    const logoHtml = `<div style="text-align:center;margin:${margin};">
        <img src="${src}" alt="Weekplore" width="${validLogoWidth(logo.width)}" style="display:inline-block;max-width:100%;height:auto;">
    </div>`;
    return isBottom ? body + logoHtml : logoHtml + body;
}
