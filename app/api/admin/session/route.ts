import { connection } from "next/server";
import { gateViewer } from "@/lib/content-viewer";
import { noStore } from "@/lib/admin-http";
import { readSession } from "@/lib/admin-session";
import { readStore, storageMode } from "@/lib/site-store";

export async function GET(request: Request) {
  await connection();
  const gate = await gateViewer(request, "admin");
  if (!gate.ok) return noStore({ isAdmin: false });
  const session = await readSession();
  if (!session) return noStore({ isAdmin: false });
  const store = await readStore();
  return noStore({
    isAdmin: true,
    csrf: session.csrf,
    draft: store.draft,
    storage: storageMode(),
  });
}
