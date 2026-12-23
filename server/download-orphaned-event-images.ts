import { config } from 'dotenv';
import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '.env') });

const args = process.argv.slice(2);
const valueAfter = (flag: string) => {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : undefined;
};

const outputArgument = valueAfter('--output');
const minimumMegabytes = Number(valueAfter('--min-mb') ?? '20');

if (!outputArgument || !path.isAbsolute(outputArgument)) {
  throw new Error('Provide an absolute destination with --output.');
}
if (!Number.isFinite(minimumMegabytes) || minimumMegabytes < 0) {
  throw new Error('--min-mb must be a non-negative number.');
}

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !serviceRoleKey) throw new Error('Supabase configuration is missing.');

const db = createClient(supabaseUrl, serviceRoleKey);
const bucket = 'event-images';
const outputRoot = path.resolve(outputArgument);

type StoredObject = { path: string; size: number; created_at?: string | null };

async function listStoredObjects() {
  const objects: StoredObject[] = [];
  const directories = [''];

  while (directories.length) {
    const prefix = directories.shift()!;
    for (let offset = 0; ; offset += 1000) {
      const result = await db.storage.from(bucket).list(prefix, {
        limit: 1000,
        offset,
        sortBy: { column: 'name', order: 'asc' },
      });
      if (result.error) throw result.error;

      for (const object of result.data || []) {
        const objectPath = prefix ? `${prefix}/${object.name}` : object.name;
        const size = Number(object.metadata?.size);
        if (object.metadata && Number.isFinite(size)) {
          objects.push({ path: objectPath, size, created_at: object.created_at });
        } else {
          directories.push(objectPath);
        }
      }

      if ((result.data || []).length < 1000) break;
    }
  }

  return objects;
}

async function listReferences() {
  const urls: string[] = [];
  for (let offset = 0; ; offset += 1000) {
    const images = await db.from('event_images').select('image_url').range(offset, offset + 999);
    if (images.error) throw images.error;
    urls.push(...(images.data || []).map((image) => image.image_url));
    if ((images.data || []).length < 1000) break;
  }
  for (let offset = 0; ; offset += 1000) {
    const events = await db.from('events').select('cover_image_url').range(offset, offset + 999);
    if (events.error) throw events.error;
    urls.push(...(events.data || []).map((event) => event.cover_image_url));
    if ((events.data || []).length < 1000) break;
  }

  const references = new Set<string>();
  for (const value of urls) {
    if (typeof value !== 'string') continue;
    const match = value.match(/\/storage\/v1\/object\/public\/event-images\/(.+?)(?:\?|$)/);
    if (match) references.add(decodeURIComponent(match[1]));
  }
  return references;
}

const safeDestination = (objectPath: string) => {
  const destination = path.resolve(outputRoot, ...objectPath.split('/'));
  const relative = path.relative(outputRoot, destination);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error(`Unsafe object path: ${objectPath}`);
  return destination;
};

async function sha256(filePath: string) {
  return createHash('sha256').update(await readFile(filePath)).digest('hex');
}

async function main() {
  await mkdir(outputRoot, { recursive: true });
  const [objects, references] = await Promise.all([listStoredObjects(), listReferences()]);
  const minimumBytes = minimumMegabytes * 1024 * 1024;
  const selected = objects
    .filter((object) => !references.has(object.path) && object.size >= minimumBytes)
    .sort((left, right) => right.size - left.size);

  console.log(`Downloading ${selected.length} unreferenced files (${minimumMegabytes} MB or larger).`);
  const manifest: Array<Record<string, unknown>> = new Array(selected.length);
  let nextIndex = 0;
  const worker = async () => {
    while (true) {
      const index = nextIndex++;
      if (index >= selected.length) return;
      const object = selected[index];
      const destination = safeDestination(object.path);
      await mkdir(path.dirname(destination), { recursive: true });

      let reused = false;
      try {
        reused = (await stat(destination)).size === object.size;
      } catch {
        reused = false;
      }

      if (!reused) {
        const result = await db.storage.from(bucket).download(object.path);
        if (result.error) throw result.error;
        const bytes = Buffer.from(await result.data.arrayBuffer());
        if (bytes.length !== object.size) {
          throw new Error(`Size mismatch for ${object.path}: expected ${object.size}, received ${bytes.length}.`);
        }
        await writeFile(destination, bytes);
      }

      const downloadedSize = (await stat(destination)).size;
      if (downloadedSize !== object.size) throw new Error(`Verification failed for ${object.path}.`);
      manifest[index] = {
        path: object.path,
        bytes: object.size,
        created_at: object.created_at ?? null,
        sha256: await sha256(destination),
      };
      console.log(`[${index + 1}/${selected.length}] ${reused ? 'Verified' : 'Downloaded'} ${object.path}`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, selected.length) }, worker));

  const totalBytes = selected.reduce((sum, object) => sum + object.size, 0);
  await writeFile(path.join(outputRoot, 'manifest.json'), JSON.stringify({
    bucket,
    created_at: new Date().toISOString(),
    minimum_megabytes: minimumMegabytes,
    files: manifest,
    total_bytes: totalBytes,
  }, null, 2));

  console.log(`Verified ${selected.length} files (${(totalBytes / 1024 / 1024).toFixed(2)} MB).`);
  console.log(`Backup: ${outputRoot}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
