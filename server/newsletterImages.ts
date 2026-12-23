import sanitizeHtml from 'sanitize-html';

const safeEmailStyleValue = /^(?!.*(?:expression|javascript:|vbscript:|url\s*\(|@import|behavior\s*:|-moz-binding))[^{};]*$/i;
const emailStyles = [
    'color', 'background-color',
    'font-family', 'font-size', 'font-style', 'font-weight', 'line-height',
    'text-align', 'text-decoration', 'text-transform', 'letter-spacing', 'white-space',
    'width', 'min-width', 'max-width', 'height', 'min-height', 'max-height',
    'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'border', 'border-top', 'border-right', 'border-bottom', 'border-left',
    'border-color', 'border-style', 'border-width', 'border-radius',
    'border-collapse', 'border-spacing', 'table-layout',
    'display', 'vertical-align', 'overflow-wrap', 'word-break', 'opacity',
];

export function sanitizeNewsletterHtml(html: string) {
    return sanitizeHtml(html, { allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
        allowedAttributes: {
            ...sanitizeHtml.defaults.allowedAttributes,
            '*': ['style', 'align', 'valign'],
            a: [...(sanitizeHtml.defaults.allowedAttributes.a || []), 'style', 'rel'],
            img: ['src', 'alt', 'style', 'width'],
            table: ['style', 'width', 'cellpadding', 'cellspacing', 'border', 'role', 'align'],
            td: ['style', 'width', 'height', 'colspan', 'rowspan', 'align', 'valign'],
            th: ['style', 'width', 'height', 'colspan', 'rowspan', 'align', 'valign'],
        },
        allowedSchemes: ['https', 'mailto', 'tel'], allowedSchemesByTag: { img: ['https'] }, allowProtocolRelative: false,
        transformTags: { img: (_tag, attrs) => ({ tagName: 'img', attribs: { src: attrs.src || '', alt: attrs.alt || '', ...(Number.isFinite(Number(attrs.width)) && Number(attrs.width) > 0 ? { width: String(Math.min(1200, Math.round(Number(attrs.width)))) } : {}), style: 'max-width:100%;height:auto;display:block;margin:16px auto' } }) },
        allowedStyles: {
            '*': Object.fromEntries(emailStyles.map(property => [property, [safeEmailStyleValue]])),
            img: { 'max-width': [/^100%$/], height: [/^auto$/], display: [/^block$/], margin: [/^16px auto$/] },
        },
    });
}
export function imageExtension(bytes: Buffer, mime: string) {
    if (mime === 'image/png' && bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'png';
    if (mime === 'image/jpeg' && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'jpg';
    if (mime === 'image/webp' && bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP') return 'webp';
    return null;
}
