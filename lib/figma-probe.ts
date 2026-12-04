export const FIGMA_EMBED =
  "https://embed.figma.com/design/uhELHaedVJcRgLP7WOIWoc/Andromeda-site-system?node-id=0-1&embed-host=share";

export const PROBE_TIMEOUT_MS = 2000;

const noStore = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};

function probeJson(body: { ok: boolean; status: number }, status = 200) {
  return Response.json(body, { status, headers: noStore });
}

/**
 * Status check for the About embed. The fetched address is the constant embed.
 * A visitor cannot pass a URL. Redirects are not followed.
 */
export async function probeResponse(
  _request: Request,
  deps: {
    sameOrigin: boolean;
    viewer: boolean;
    actorKey: string;
    throttle: {
      blocked(key: string): Promise<boolean>;
      hit(key: string): Promise<void>;
    };
    fetchImpl?: typeof fetch;
  },
) {
  if (!deps.sameOrigin && !deps.viewer) return probeJson({ ok: false, status: 0 }, 401);
  if (await deps.throttle.blocked(deps.actorKey)) return probeJson({ ok: false, status: 0 }, 429);
  await deps.throttle.hit(deps.actorKey);

  const load = deps.fetchImpl ?? fetch;
  try {
    const res = await load(FIGMA_EMBED, {
      method: "GET",
      redirect: "manual",
      cache: "no-store",
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "User-Agent": "AndromedaSite-figma-probe/1.0",
      },
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    return probeJson({ ok: res.ok, status: res.status });
  } catch {
    return probeJson({ ok: false, status: 0 });
  }
}
