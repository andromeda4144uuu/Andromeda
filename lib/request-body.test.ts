import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readBoundedJson } from "./request-body.ts";

describe("bounded request bodies", () => {
  it("rejects a body larger than the cap even when Content-Length is omitted", async () => {
    const request = new Request("https://andromeda.example/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "a", password: "b".repeat(5000) }),
    });
    const parsed = await readBoundedJson(request, 1000);
    assert.equal(parsed.ok, false);
    if (!parsed.ok) assert.equal(parsed.reason, "too-large");
  });

  it("reads a small JSON body", async () => {
    const request = new Request("https://andromeda.example/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "ada" }),
    });
    const parsed = await readBoundedJson(request, 1000);
    assert.equal(parsed.ok, true);
    if (parsed.ok) assert.deepEqual(parsed.value, { username: "ada" });
  });
});
