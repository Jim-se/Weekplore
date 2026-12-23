import assert from 'node:assert/strict';
import test from 'node:test';
import { storageObjectPathFromPublicUrl, uniqueStorageObjectPaths } from './storageObjects.js';

const projectUrl = 'https://project-ref.supabase.co';

test('extracts and decodes a public object path from the current project', () => {
    assert.equal(
        storageObjectPathFromPublicUrl(
            `${projectUrl}/storage/v1/object/public/event-images/events/photo%20one.webp`,
            'event-images',
            projectUrl,
        ),
        'events/photo one.webp',
    );
});

test('rejects external, private, malformed, and unsafe storage URLs', () => {
    assert.equal(storageObjectPathFromPublicUrl(
        'https://other-project.supabase.co/storage/v1/object/public/event-images/events/photo.webp',
        'event-images',
        projectUrl,
    ), null);
    assert.equal(storageObjectPathFromPublicUrl(
        `${projectUrl}/storage/v1/object/sign/event-images/events/photo.webp`,
        'event-images',
        projectUrl,
    ), null);
    assert.equal(storageObjectPathFromPublicUrl(
        `${projectUrl}/storage/v1/object/public/event-images/events/%2E%2E/photo.webp`,
        'event-images',
        projectUrl,
    ), null);
    assert.equal(storageObjectPathFromPublicUrl('not a url', 'event-images', projectUrl), null);
});

test('deduplicates valid paths', () => {
    const url = `${projectUrl}/storage/v1/object/public/event-images/events/photo.webp`;
    assert.deepEqual(uniqueStorageObjectPaths([url, url, null], 'event-images', projectUrl), [
        'events/photo.webp',
    ]);
});
