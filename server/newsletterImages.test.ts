import { test } from 'node:test';
import assert from 'node:assert/strict';
import { imageExtension, sanitizeNewsletterHtml } from './newsletterImages.js';
import { broadcastHtml } from './newsletterBroadcast.js';

test('newsletter images survive sanitizing and broadcast rendering without unsafe attributes', () => {
    const input = '<p>Hello</p><img src="https://example.com/image.jpg" alt="Event" onerror="alert(1)"><script>bad()</script>';
    const html = sanitizeNewsletterHtml(input);
    assert.ok(html.includes('https://example.com/image.jpg'));
    assert.ok(html.includes('max-width:100%'));
    assert.ok(!html.includes('onerror'));
    assert.ok(!html.includes('<script>'));
    assert.ok(broadcastHtml(html, '').includes('https://example.com/image.jpg'));
    assert.ok(!sanitizeNewsletterHtml('<img src="javascript:alert(1)">').includes('javascript:'));
    assert.ok(!sanitizeNewsletterHtml('<img src="data:image/svg+xml,abc">').includes('data:'));
});

test('image upload rejects wrong signatures and SVG', () => {
    assert.equal(imageExtension(Buffer.from('<svg/>'), 'image/png'), null);
    assert.equal(imageExtension(Buffer.from([255,216,255,0]), 'image/jpeg'), 'jpg');
    assert.equal(imageExtension(Buffer.from([137,80,78,71,13,10,26,10]), 'image/png'), 'png');
    assert.equal(imageExtension(Buffer.from('RIFF0000WEBP'), 'image/webp'), 'webp');
});

test('chosen image width survives email sanitizing and broadcast rendering', () => {
    const input = '<img src="https://example.com/photo.jpg" width="240" height="500">';
    const html = sanitizeNewsletterHtml(input);
    assert.ok(html.includes('width="240"'));
    assert.ok(html.includes('height:auto'));
    assert.ok(!html.includes('height="500"'));
    assert.ok(broadcastHtml(html, '').includes('width="240"'));
    assert.ok(sanitizeNewsletterHtml('<img src="https://example.com/a.jpg" width="99999">').includes('width="1200"'));
    assert.ok(!sanitizeNewsletterHtml('<img src="https://example.com/a.jpg" width="bad">').includes('width="bad"'));
});

test('common email layout HTML and booking button styles survive sanitizing', () => {
    const input = '<table width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse"><tr><td style="padding:24px;background-color:#faf7f2;text-align:center"><h2 style="font-size:28px;color:#4b3d2e">April events</h2><a href="https://weekplore.gr/events/1" style="display:inline-block;padding:12px 24px;background-color:#4b3d2e;color:#ffffff;border-radius:999px;text-decoration:none" onclick="bad()">Book now</a></td></tr></table><script>bad()</script>';
    const html = sanitizeNewsletterHtml(input);
    assert.ok(html.includes('<table'));
    assert.ok(html.includes('width="100%"'));
    assert.ok(html.includes('border-collapse:collapse'));
    assert.ok(html.includes('padding:24px'));
    assert.ok(html.includes('display:inline-block'));
    assert.ok(html.includes('https://weekplore.gr/events/1'));
    assert.ok(!html.includes('onclick'));
    assert.ok(!html.includes('<script>'));
});

test('unsafe links and CSS functions are removed from newsletter HTML', () => {
    const html = sanitizeNewsletterHtml('<a href="javascript:alert(1)" style="background:url(https://bad.example/x);color:red">Bad</a>');
    assert.ok(!html.includes('javascript:'));
    assert.ok(!html.includes('url('));
    assert.ok(html.includes('color:red'));
});
