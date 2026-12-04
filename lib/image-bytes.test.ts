import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { extensionForKind, imageKind } from "./image-bytes.ts";

describe("image bytes", () => {
  it("names a file from its leading bytes", () => {
    assert.equal(imageKind(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])), "png");
    assert.equal(imageKind(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0])), "jpg");
    assert.equal(imageKind(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'>")), "");
    assert.equal(extensionForKind("jpg"), "jpg");
    assert.equal(extensionForKind("webp"), "webp");
  });
});
