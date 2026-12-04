import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadOrCreateSessionSecret, replaceSessionSecret, type SessionSecretIo } from "./session-secret.ts";

const CREATED = "c".repeat(64);
const DERIVED = "d".repeat(64);
const FILE = "f".repeat(64);
const DATABASE = "b".repeat(64);

function io(partial: Partial<SessionSecretIo>): SessionSecretIo {
  return {
    readFile: async () => null,
    writeFile: async () => false,
    readDb: async () => null,
    writeDb: async () => false,
    create: () => CREATED,
    derive: () => DERIVED,
    ...partial,
  };
}

describe("session secret stores", () => {
  it("keeps a database secret when the file is missing", async () => {
    const secret = await loadOrCreateSessionSecret(io({ readDb: async () => DATABASE, readFile: async () => FILE }));
    assert.equal(secret, DATABASE);
  });

  it("keeps the file secret when the database has no row", async () => {
    const secret = await loadOrCreateSessionSecret(io({ readFile: async () => FILE }));
    assert.equal(secret, FILE);
  });

  it("stores a new secret in postgres when the disk write fails", async () => {
    let stored: string | null = null;
    const secret = await loadOrCreateSessionSecret(
      io({
        readFile: async () => {
          throw new Error("read-only");
        },
        writeFile: async () => false,
        readDb: async () => stored,
        writeDb: async (value) => {
          stored = value;
          return true;
        },
      }),
    );
    assert.equal(secret, CREATED);
    assert.equal(stored, CREATED);
  });

  it("derives a stable secret when neither store can be written", async () => {
    const broken = io({
      readFile: async () => {
        throw new Error("read-only");
      },
      writeFile: async () => {
        throw new Error("read-only");
      },
      readDb: async () => {
        throw new Error("no database");
      },
      writeDb: async () => {
        throw new Error("no database");
      },
    });
    assert.equal(await loadOrCreateSessionSecret(broken), DERIVED);
    assert.equal(await loadOrCreateSessionSecret(broken), DERIVED);
  });

  it("replaces the stored secret without throwing when a store is read-only", async () => {
    let stored: string | null = null;
    await replaceSessionSecret(
      {
        writeDb: async (value) => {
          stored = value;
          return true;
        },
        writeFile: async () => {
          throw new Error("read-only");
        },
      },
      CREATED,
    );
    assert.equal(stored, CREATED);
  });
});
