import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { saveBytes } from "./upload-store.ts";

describe("photo upload store", () => {
  it("saves to the database when the disk write fails", async () => {
    let saved = false;
    await saveBytes({
      writeDisk: async () => {
        throw new Error("read-only");
      },
      writeDb: async () => {
        saved = true;
      },
    });
    assert.equal(saved, true);
  });

  it("reports the disk error when there is no database", async () => {
    await assert.rejects(
      () =>
        saveBytes({
          writeDisk: async () => {
            throw new Error("read-only");
          },
        }),
      /read-only/,
    );
  });
});
