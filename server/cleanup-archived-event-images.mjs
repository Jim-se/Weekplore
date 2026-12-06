import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load the project root first, then let server/.env fill in missing values.
dotenv.config({ path: new URL('../.env', import.meta.url) });
dotenv.config({ path: new URL('./.env', import.meta.url) });

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucketName = 'event-images';
const archivedStatuses = new Set(['archived', 'canceled', 'cancelled']);
const shouldDelete = process.argv.includes('--delete');

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing Supabase environment variables. Need SUPABASE_URL or VITE_SUPABASE_URL, plus SUPABASE_SERVICE_ROLE_KEY in the root .env or server/.env.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function storagePathFromPublicUrl(value) {
  if (typeof value !== 'string' || !value) return null;

  try {
    const url = new URL(value);
    const expectedOrigin = new URL(supabaseUrl).origin;
    const prefix = `/storage/v1/object/public/${bucketName}/`;

    if (url.origin !== expectedOrigin || !url.pathname.startsWith(prefix)) return null;

    const path = decodeURIComponent(url.pathname.slice(prefix.length));
    return path && !path.split('/').includes('..') ? path : null;
  } catch {
    return null;
  }
}

async function fetchAll(table, columns) {
  const rows = [];
  const pageSize = 1000;

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .range(from, from + pageSize - 1);

    if (error) throw new Error(`Could not read ${table}: ${error.message}`);
    rows.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
  }

  return rows;
}

const [events, eventImages] = await Promise.all([
  fetchAll('events', 'id, title, status, cover_image_url'),
  fetchAll('event_images', 'event_id, image_url'),
]);

const eventsById = new Map(events.map((event) => [String(event.id), event]));
const archivedEventIds = new Set(
  events
    .filter((event) => archivedStatuses.has(String(event.status ?? '').toLowerCase()))
    .map((event) => String(event.id)),
);

const archivedPaths = new Set();
const activeReferencedPaths = new Set();

for (const event of events) {
  const path = storagePathFromPublicUrl(event.cover_image_url);
  if (!path) continue;
  if (archivedEventIds.has(String(event.id))) archivedPaths.add(path);
  else activeReferencedPaths.add(path);
}

for (const image of eventImages) {
  const path = storagePathFromPublicUrl(image.image_url);
  if (!path) continue;
  if (archivedEventIds.has(String(image.event_id))) archivedPaths.add(path);
  else activeReferencedPaths.add(path);
}

// Keep any object also referenced by an active/non-archived event.
const deletablePaths = [...archivedPaths]
  .filter((path) => !activeReferencedPaths.has(path))
  .sort();

const unrecognizedArchivedImageCount = archivedPaths.size;
const candidateCount = deletablePaths.length;

console.log(`Archived/canceled events found: ${archivedEventIds.size}`);
console.log(`Unique archived event image objects found: ${unrecognizedArchivedImageCount}`);
console.log(`Objects not referenced by active events: ${candidateCount}`);

if (candidateCount === 0) {
  console.log('Nothing to delete.');
  process.exit(0);
}

console.log('\nCandidate Storage paths:');
for (const path of deletablePaths) console.log(`  ${path}`);

if (!shouldDelete) {
  console.log('\nPreview only. Review the paths, then rerun with --delete to remove these files.');
  process.exit(0);
}

for (let index = 0; index < deletablePaths.length; index += 1000) {
  const batch = deletablePaths.slice(index, index + 1000);
  const { data, error } = await supabase.storage.from(bucketName).remove(batch);
  if (error) throw new Error(`Storage deletion failed: ${error.message}`);
  console.log(`Deleted ${data?.length ?? batch.length} object(s).`);
}

console.log('Cleanup complete. Event records were left unchanged.');
