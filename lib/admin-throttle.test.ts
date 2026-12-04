import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import {
  LOGIN_LIMIT,
  fileThrottleIo,
  isThrottleLocked,
  nextThrottle,
  recordThrottle,
  throttleIsBlocked,
} from "./admin-throttle-logic.ts";

describe("persisted login throttle", () => {
  it("locks on the fifth failure and keeps that lock for a new reader", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "throttle-"));
    const file = path.join(dir, "admin-throttle.json");
    const writer = fileThrottleIo(file);
    const now = Date.now();
    for (let i = 0; i < LOGIN_LIMIT.maxFails; i += 1) {
      await recordThrottle(writer, "actor:1", LOGIN_LIMIT, now);
    }
    const reader = fileThrottleIo(file);
    assert.equal(await throttleIsBlocked(reader, "actor:1", now + 1), true);
    const row = await reader.read("actor:1");
    assert.equal(isThrottleLocked(row, now + 1), true);
    assert.equal(row && row.lockedUntil > now, true);
    await rm(dir, { recursive: true, force: true });
  });

  it("clears a stored lock so the next process can try again", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "throttle-"));
    const file = path.join(dir, "admin-throttle.json");
    const first = fileThrottleIo(file);
    const now = Date.now();
    await recordThrottle(first, "actor:2", LOGIN_LIMIT, now);
    await first.update("actor:2", () => null);
    const second = fileThrottleIo(file);
    assert.equal(await throttleIsBlocked(second, "actor:2", now), false);
    await rm(dir, { recursive: true, force: true });
  });

  it("starts a new window after the old one expires", () => {
    const first = nextThrottle(null, 0, LOGIN_LIMIT);
    const later = nextThrottle(first, first.resetAt + 1, LOGIN_LIMIT);
    assert.equal(later.fails, 1);
    assert.equal(later.lockedUntil, 0);
  });
});
