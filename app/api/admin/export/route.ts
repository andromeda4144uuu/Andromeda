import { connection } from "next/server";
import { acceptsJson, noStore, requireAdmin } from "@/lib/admin-http";
import {
  collectUploadsForExport,
  listStoredUploadNames,
  uploadNamesInStore,
} from "@/lib/site-media";
import { readStore, storageMode } from "@/lib/site-store";

export async function POST(request: Request) {
  await connection();
  if (!acceptsJson(request) || !(await requireAdmin(request))) return noStore({ error: "Нужен вход" }, 401);

  const store = await readStore();
  const names = new Set<string>([...uploadNamesInStore(store), ...(await listStoredUploadNames())]);
  const uploads = await collectUploadsForExport(names);

  const pack = {
    version: 1 as const,
    exportedAt: new Date().toISOString(),
    storage: storageMode(),
    store,
    uploads,
  };

  const body = JSON.stringify(pack);
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="andromeda-site-content-${stamp}.json"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "X-Frame-Options": "DENY",
    },
  });
}
