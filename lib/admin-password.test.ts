import assert from "node:assert/strict";
import { randomBytes, scryptSync } from "node:crypto";
import { afterEach, describe, it } from "node:test";
import { Buffer } from "node:buffer";
import {
  DEV_RESET_CODE,
  decodePasswordHash,
  hashPassword,
  hashUsername,
  verifyAdmin,
  verifyMaterial,
  verifyResetCode,
} from "./admin-password.ts";

const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 } as const;
const PASSWORD = "paste-me-please";
const USER = "editor";

const previous = {
  NODE_ENV: process.env.NODE_ENV,
  ADMIN_USERNAME: process.env.ADMIN_USERNAME,
  ADMIN_PASSWORD_SALT: process.env.ADMIN_PASSWORD_SALT,
  ADMIN_PASSWORD_HASH: process.env.ADMIN_PASSWORD_HASH,
  ADMIN_RESET_CODE: process.env.ADMIN_RESET_CODE,
};

afterEach(() => {
  process.env.NODE_ENV = previous.NODE_ENV;
  for (const key of ["ADMIN_USERNAME", "ADMIN_PASSWORD_SALT", "ADMIN_PASSWORD_HASH", "ADMIN_RESET_CODE"] as const) {
    const value = previous[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("admin password verification", { concurrency: 1 }, () => {
  it("rejects a quoted or wrapped hash before any password can match", () => {
    const hashHex = "ab".repeat(64);
    const quoted = `"${hashHex}"`;
    const broken = `${hashHex.slice(0, 24)}\n${hashHex.slice(24)}`;
    assert.equal(Buffer.from(quoted, "hex").length, 0);
    assert.notEqual(Buffer.from(broken, "hex").length, 64);
    assert.equal(decodePasswordHash(quoted)?.length, 64);
    assert.equal(decodePasswordHash(`\uFEFF${broken}`)?.length, 64);
    assert.equal(decodePasswordHash(`0x${hashHex}`)?.length, 64);
  });

  it("accepts the legacy string salt and a pasted password", () => {
    const salt = randomBytes(16).toString("hex");
    const hashHex = hashPassword(PASSWORD, salt);
    process.env.ADMIN_USERNAME = `"${USER}"`;
    process.env.ADMIN_PASSWORD_SALT = `"${salt}"\n`;
    process.env.ADMIN_PASSWORD_HASH = `\uFEFF"${hashHex.slice(0, 40)}\n${hashHex.slice(40)}"`;

    assert.equal(verifyAdmin(` ${USER}\n`, `${PASSWORD}\n`), true);
    assert.equal(verifyAdmin(USER, "wrong-password"), false);
    assert.equal(verifyAdmin("someone-else", PASSWORD), false);
  });

  it("accepts a salt that was decoded from hex before scrypt", () => {
    const salt = randomBytes(16).toString("hex");
    const hashHex = scryptSync(PASSWORD, Buffer.from(salt, "hex"), 64, SCRYPT).toString("hex");
    assert.equal(verifyMaterial(USER, PASSWORD, { username: USER, salt, hashHex }), true);
  });

  it("accepts a sha256 login hash with no plaintext login stored", () => {
    const salt = "string-salt-not-hex";
    const hashHex = hashPassword(PASSWORD, salt);
    assert.equal(
      verifyMaterial(USER, PASSWORD, { username: hashUsername(USER), salt, hashHex }),
      true,
    );
    assert.equal(
      verifyMaterial(USER, PASSWORD, { username: hashUsername(USER).toUpperCase(), salt, hashHex }),
      true,
    );
  });

  it("keeps the code word out of production when the env secret is missing", () => {
    delete process.env.ADMIN_RESET_CODE;
    process.env.NODE_ENV = "production";
    assert.equal(verifyResetCode(DEV_RESET_CODE), false);

    process.env.ADMIN_RESET_CODE = '"sample-code-word"\n';
    assert.equal(verifyResetCode("sample-code-word"), true);
    assert.equal(verifyResetCode("nope"), false);

    delete process.env.ADMIN_RESET_CODE;
    process.env.NODE_ENV = "development";
    assert.equal(verifyResetCode(DEV_RESET_CODE), true);
    assert.equal(verifyResetCode("sample-code-word"), false);
  });
});
