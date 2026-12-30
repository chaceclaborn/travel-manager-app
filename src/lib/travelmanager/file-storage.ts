import { createSupabaseAdmin } from '@/lib/supabase/admin';

/**
 * Deleting uploaded files (attachments and receipts).
 *
 * Deleting a database row never deletes the file it points at, so every path
 * that destroys a trip, an expense or an account has to come through here too.
 * Otherwise passports, tickets and receipts outlive the thing the person asked
 * us to delete.
 */

const BUCKET = 'trip-attachments';
const LIST_PAGE = 100;
const REMOVE_BATCH = 100;

type Bucket = ReturnType<ReturnType<typeof createSupabaseAdmin>['storage']['from']>;

/**
 * Every file under a prefix, however deep. Attachments sit at
 * `<owner>/<trip>/<file>` and receipts one level deeper at
 * `<owner>/receipts/<expense>/<file>`, so a fixed-depth walk misses one of them.
 * Storage reports folders as entries with a null id.
 */
async function listFilesUnder(bucket: Bucket, prefix: string): Promise<string[]> {
  const files: string[] = [];
  for (let offset = 0; ; offset += LIST_PAGE) {
    const { data, error } = await bucket.list(prefix, { limit: LIST_PAGE, offset });
    if (error) throw new Error(`Could not list stored files: ${error.message}`);
    for (const entry of data ?? []) {
      const path = `${prefix}/${entry.name}`;
      if (entry.id === null) files.push(...(await listFilesUnder(bucket, path)));
      else files.push(path);
    }
    if (!data || data.length < LIST_PAGE) return files;
  }
}

async function removeAll(bucket: Bucket, paths: string[]): Promise<void> {
  for (let i = 0; i < paths.length; i += REMOVE_BATCH) {
    const { error } = await bucket.remove(paths.slice(i, i + REMOVE_BATCH));
    if (error) throw new Error(`Could not delete stored files: ${error.message}`);
  }
}

/** Delete everything an account owns. Throws, so a failure stops the deletion. */
export async function removeAllFilesForUser(userId: string): Promise<void> {
  if (!userId) throw new Error('userId is required');
  const bucket = createSupabaseAdmin().storage.from(BUCKET);
  await removeAll(bucket, await listFilesUnder(bucket, userId));
}

/**
 * Delete specific files after their rows are gone. Never throws: the person's
 * delete has already succeeded, so a leftover file is logged, not a 500.
 */
export async function removeFilesQuietly(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  try {
    await removeAll(createSupabaseAdmin().storage.from(BUCKET), paths);
  } catch (error) {
    console.error('Stored file cleanup failed:', error instanceof Error ? error.message : error);
  }
}

/**
 * Is this a receipt path our own upload route would have written for this trip
 * owner? receiptPath was once writable from the client, so a stored value is
 * checked before it is used to delete anything with the service role.
 */
export function isReceiptPathFor(ownerId: string, path: string | null): path is string {
  return !!path && path.startsWith(`${ownerId}/receipts/`) && !path.split('/').includes('..');
}
