import { connection } from "next/server";
import { isUploadName, readUploadBytes } from "@/lib/site-media";

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  await connection();
  const { name } = await context.params;
  if (!isUploadName(name)) return new Response("Not found", { status: 404 });

  const loaded = await readUploadBytes(name);
  if (!loaded) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(loaded.bytes), {
    headers: {
      "Content-Type": loaded.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
