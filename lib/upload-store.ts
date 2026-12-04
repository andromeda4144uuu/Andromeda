/**
 * Keep the photo when the published disk is read-only.
 * The database write still runs after a failed disk write.
 */
export async function saveBytes(io: { writeDisk: () => Promise<void>; writeDb?: () => Promise<void> }) {
  let diskError: unknown = null;
  try {
    await io.writeDisk();
  } catch (error) {
    diskError = error;
  }
  if (io.writeDb) {
    await io.writeDb();
    return;
  }
  if (diskError) throw diskError;
}
