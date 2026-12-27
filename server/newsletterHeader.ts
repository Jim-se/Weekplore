export const newsletterLogoWidth = { min: 80, max: 600, default: 280 } as const;
const logoWidthPrefix = /^<!--weekplore-logo-width:(\d{1,3})-->/;

function validLogoWidth(width: number) {
    return Number.isInteger(width) && width >= newsletterLogoWidth.min && width <= newsletterLogoWidth.max
        ? width
        : newsletterLogoWidth.default;
}

// Keep the per-draft setting in the stored HTML without exposing it in the editor or emails.
export function splitNewsletterBody(html: string) {
    const prefix = html.match(logoWidthPrefix);
    return {
        body: prefix ? html.slice(prefix[0].length) : html,
        logoWidth: prefix ? validLogoWidth(Number(prefix[1])) : newsletterLogoWidth.default,
    };
}

export function serializeNewsletterBody(body: string, width: number = newsletterLogoWidth.default) {
    const logoWidth = validLogoWidth(width);
    if (logoWidth === newsletterLogoWidth.default) return body;
    return `<!--weekplore-logo-width:${logoWidth}-->${body}`;
}

export function newsletterLogoHeader(width: number = newsletterLogoWidth.default, origin = 'https://weekplore.gr') {
    return `<div style="text-align:center;margin:0 0 20px;">
        <img src="${origin}/images/newsletter-logo-cropped.png" alt="Weekplore" width="${validLogoWidth(width)}" style="display:inline-block;max-width:100%;height:auto;">
    </div>`;
}
