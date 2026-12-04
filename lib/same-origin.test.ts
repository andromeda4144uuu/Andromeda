import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { originAllowed } from "./same-origin.ts";

function headers(values: Record<string, string>) {
  return {
    get(name: string) {
      return values[name.toLowerCase()] ?? null;
    },
  };
}

describe("admin origin check", () => {
  it("trusts a browser same-origin fetch when the proxy rewrote Host", () => {
    assert.equal(
      originAllowed(
        headers({
          "sec-fetch-site": "same-origin",
          origin: "https://andromeda-site.apps.grok.bot",
          host: "10.0.0.8:3000",
        }),
      ),
      true,
    );
  });

  it("rejects a cross-site browser request", () => {
    assert.equal(
      originAllowed(
        headers({
          "sec-fetch-site": "cross-site",
          origin: "https://andromeda-site.apps.grok.bot",
          host: "andromeda-site.apps.grok.bot",
        }),
      ),
      false,
    );
  });

  it("accepts the public host from x-forwarded-host when Sec-Fetch-Site is absent", () => {
    assert.equal(
      originAllowed(
        headers({
          origin: "https://andromeda-site.apps.grok.bot",
          "x-forwarded-host": "andromeda-site.apps.grok.bot, internal",
          host: "10.0.0.8:3000",
        }),
      ),
      true,
    );
    assert.equal(
      originAllowed(
        headers({
          origin: "https://evil.example",
          "x-forwarded-host": "andromeda-site.apps.grok.bot",
          host: "evil.example",
        }),
      ),
      false,
    );
  });

  it("ignores default ports", () => {
    assert.equal(
      originAllowed(
        headers({
          origin: "https://andromeda-site.apps.grok.bot",
          host: "andromeda-site.apps.grok.bot:443",
        }),
      ),
      true,
    );
  });
});
