import { connection } from "next/server";
import { imageContentType, readWatermarked, resolvePublicImageAsync } from "@/lib/watermarked-file";

export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  await connection();
  const { path: parts } = await context.params;
  const segments = parts ?? [];
  const openedOutside = segments[0] === "_open";
  const source = await resolvePublicImageAsync(openedOutside ? segments.slice(1) : segments);
  if (!source) return new Response("Not found", { status: 404 });

  try {
    const body = await readWatermarked(source);
    return new Response(new Uint8Array(body), {
      headers: {
        "Content-Type": imageContentType(source),
        "Cache-Control": openedOutside ? "private, no-store" : "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error(error);
    return new Response("Watermark failed", { status: 500 });
  }
}
