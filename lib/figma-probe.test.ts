import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { PROBE_LIMIT, fileThrottleIo, recordThrottle, throttleIsBlocked } from "./admin-throttle-logic.ts";
import { FIGMA_EMBED, PROBE_TIMEOUT_MS, probeResponse } from "./figma-probe.ts";

const probeUrl = "https://andromeda.example/api/about/figma-probe?url=https://evil.example/secret";

describe("figma probe limits", () => {
  it("rejects a caller who is neither same-origin nor the signed-in viewer", async () => {
    let called = false;
    const response = await probeResponse(new Request(probeUrl), {
      sameOrigin: false,
      viewer: false,
      actorKey: "probe:stranger",
      throttle: { blocked: async () => false, hit: async () => undefined },
      fetchImpl: async () => {
        called = true;
        return new Response("no");
      },
    });
    assert.equal(response.status, 401);
    assert.equal(called, false);
  });

  it("fetches only the constant embed, does not follow redirects, and uses a short timeout", async () => {
    let seen: { url?: string; redirect?: RequestRedirect; signal?: AbortSignal } = {};
    const response = await probeResponse(new Request(probeUrl), {
      sameOrigin: true,
      viewer: false,
      actorKey: "probe:page",
      throttle: { blocked: async () => false, hit: async () => undefined },
      fetchImpl: async (input, init) => {
        seen = {
          url: String(input),
          redirect: init?.redirect,
          signal: init?.signal ?? undefined,
        };
        return new Response("<html></html>", { status: 200 });
      },
    });
    assert.equal(response.status, 200);
    const body = (await response.json()) as { ok: boolean; status: number };
    assert.equal(body.ok, true);
    assert.equal(body.status, 200);
    assert.equal(seen.url, FIGMA_EMBED);
    assert.equal(seen.redirect, "manual");
    assert.ok(seen.signal);
    assert.ok(PROBE_TIMEOUT_MS > 0 && PROBE_TIMEOUT_MS <= 2500);
  });

  it("stops one visitor from hammering, including a later reader of the same counter", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "probe-"));
    const file = path.join(dir, "throttle.json");
    const io = fileThrottleIo(file);
    const key = "probe:visitor";
    let fetches = 0;
    const throttle = {
      blocked: () => throttleIsBlocked(io, key),
      hit: async () => {
        await recordThrottle(io, key, PROBE_LIMIT);
      },
    };
    let status = 0;
    for (let i = 0; i < PROBE_LIMIT.maxFails + 2; i += 1) {
      const response = await probeResponse(new Request("https://andromeda.example/api/about/figma-probe"), {
        sameOrigin: true,
        viewer: false,
        actorKey: key,
        throttle,
        fetchImpl: async () => {
          fetches += 1;
          return new Response(null, { status: 204 });
        },
      });
      status = response.status;
    }
    assert.equal(fetches, PROBE_LIMIT.maxFails);
    assert.equal(status, 429);
    const later = fileThrottleIo(file);
    assert.equal(await throttleIsBlocked(later, key), true);
    await rm(dir, { recursive: true, force: true });
  });
});
