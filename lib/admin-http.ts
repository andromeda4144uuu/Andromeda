import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { loginBlocked as storedLoginBlocked, noteLoginFailure as storedLoginFailure, noteLoginSuccess as storedLoginSuccess } from "@/lib/admin-throttle";
import { readSession } from "@/lib/admin-session";
import { requireContentViewer } from "@/lib/content-viewer";
import { originAllowed } from "@/lib/same-origin";

/**
 * Client identity for rate limits.
 * Prefer the rightmost X-Forwarded-For hop (nearest proxy). Never trust only the
 * leftmost value — clients can spoof that. Without forwarded headers, use a
 * stable non-spoofable bucket rather than attacker-controlled headers.
 */
export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1].slice(0, 80);
  }
  const real = request.headers.get("x-real-ip")?.trim();
  // x-real-ip is only safe when a trusted proxy overwrites it; treat alone as weak.
  // Prefer it over a blank bucket when present, but combine with UA hash in actorKey.
  if (real) return real.slice(0, 80);
  return "direct";
}

function requestFingerprint(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  return createHash("sha256").update(ua).digest("hex").slice(0, 16);
}

export function loginActorKey(request: Request, username = "") {
  const ip = clientIp(request);
  const finger = requestFingerprint(request);
  const user = createHash("sha256")
    .update(username.trim().toLowerCase())
    .digest("hex")
    .slice(0, 16);
  // Bind to IP + UA fingerprint + attempted username so spoofed XFF alone is not enough.
  return `actor:${ip}:${finger}:${user}`;
}

export function sameOrigin(request: Request) {
  return originAllowed(request.headers);
}

export function acceptsJson(request: Request) {
  return (request.headers.get("content-type") ?? "").includes("application/json");
}

/** Per-actor rate limit stored outside this process. */
export async function loginBlocked(actorKey: string) {
  return storedLoginBlocked(actorKey);
}

export async function noteLoginFailure(actorKey: string) {
  await storedLoginFailure(actorKey);
}

export async function noteLoginSuccess(actorKey: string) {
  await storedLoginSuccess(actorKey);
}

export function probeActorKey(request: Request) {
  return `probe:${clientIp(request)}:${requestFingerprint(request)}`;
}

export async function requireAdmin(request: Request) {
  const viewer = await requireContentViewer(request);
  if (viewer instanceof Response) return null;
  if (!sameOrigin(request)) return null;
  const session = await readSession();
  if (!session) return null;
  const csrf = request.headers.get("x-csrf") ?? "";
  if (!csrf || csrf !== session.csrf) return null;
  return session;
}

export function noStore(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "X-Frame-Options": "DENY",
    },
  });
}
