import "./register-identity-resolver.ts";
import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  authorizeCredentialChange,
  claimAgainst,
  decideAccess,
  isContentPerson,
  viewerDenied,
} from "./content-viewer-policy.ts";

const { getIdentity } = await import("../cursor/identity.ts");

const previous = {
  CURSOR_APP_ID: process.env.CURSOR_APP_ID,
  VERCEL: process.env.VERCEL,
};

afterEach(() => {
  if (previous.CURSOR_APP_ID === undefined) delete process.env.CURSOR_APP_ID;
  else process.env.CURSOR_APP_ID = previous.CURSOR_APP_ID;
  if (previous.VERCEL === undefined) delete process.env.VERCEL;
  else process.env.VERCEL = previous.VERCEL;
});

function person(userId: number) {
  return { verified: true as const, kind: "person", userId };
}

describe("content admin authorization", () => {
  it("refuses an API key and anyone who is not a signed-in person", () => {
    delete process.env.CURSOR_APP_ID;
    delete process.env.VERCEL;
    assert.equal(isContentPerson({ verified: true, kind: "key" }), false);
    assert.equal(isContentPerson({ verified: false }), false);
    const key = decideAccess({
      deployed: false,
      ownerId: null,
      identity: { verified: true, kind: "key", userId: 1001 },
      surface: "admin",
    });
    assert.equal(key.allow, false);
    if (!key.allow) assert.equal(key.status, 401);
    const local = decideAccess({
      deployed: false,
      ownerId: null,
      identity: person(0),
      surface: "admin",
    });
    assert.equal(local.allow, true);
    assert.equal(viewerDenied(401).status, 401);
  });

  it("refuses /dromadmin and credential routes when only a cookie could be present", async () => {
    process.env.CURSOR_APP_ID = "app_test";
    delete process.env.VERCEL;
    const identity = await getIdentity(
      new Request("https://andromeda.example/api/admin/credentials", {
        headers: { cookie: "drom_session=present" },
      }),
    );
    assert.equal(identity.verified, false);
    if (!identity.verified) assert.equal(identity.reason, "missing_header");
    const decision = decideAccess({ deployed: true, ownerId: 1001, identity, surface: "admin" });
    assert.equal(decision.allow, false);
    if (!decision.allow) assert.equal(decision.status, 401);
  });

  it("accepts the local simulated person so the dev CMS still opens", async () => {
    delete process.env.CURSOR_APP_ID;
    delete process.env.VERCEL;
    const identity = await getIdentity(new Request("https://andromeda.example/dromadmin"));
    assert.equal(isContentPerson(identity), true);
    const decision = decideAccess({ deployed: false, ownerId: null, identity, surface: "admin" });
    assert.equal(decision.allow, true);
    if (decision.allow) assert.equal(decision.claim, false);
  });

  it("admits only the stored owner on a deployed app, not a teammate or a key that names her", () => {
    const owner = decideAccess({ deployed: true, ownerId: 1001, identity: person(1001), surface: "admin" });
    const teammate = decideAccess({
      deployed: true,
      ownerId: 1001,
      identity: { verified: true, kind: "person", userId: 2002 },
      surface: "login",
    });
    const herKey = decideAccess({
      deployed: true,
      ownerId: 1001,
      identity: { verified: true, kind: "key" },
      surface: "admin",
    });
    assert.equal(owner.allow, true);
    assert.equal(teammate.allow, false);
    if (!teammate.allow) assert.equal(teammate.status, 403);
    assert.equal(herKey.allow, false);
    if (!herKey.allow) assert.equal(herKey.status, 401);
  });

  it("keeps admin closed until the first login, which is the only way to claim", () => {
    const admin = decideAccess({ deployed: true, ownerId: null, identity: person(1001), surface: "admin" });
    const login = decideAccess({ deployed: true, ownerId: null, identity: person(1001), surface: "login" });
    const fake = decideAccess({ deployed: true, ownerId: null, identity: person(0), surface: "login" });
    assert.equal(admin.allow, false);
    if (!admin.allow) assert.equal(admin.status, 403);
    assert.deepEqual(login, { allow: true, claim: true });
    assert.equal(fake.allow, false);
  });

  it("claims the first successful login and refuses a later different userId", () => {
    const first = decideAccess({ deployed: true, ownerId: null, identity: person(1001), surface: "login" });
    assert.equal(first.allow && first.claim, true);
    const claimed = claimAgainst(null, 1001);
    assert.deepEqual(claimed, { ownerId: 1001, admitted: true });

    const again = decideAccess({
      deployed: true,
      ownerId: claimed.ownerId,
      identity: person(1001),
      surface: "login",
    });
    assert.deepEqual(again, { allow: true, claim: false });
    assert.equal(claimAgainst(claimed.ownerId, 1001).admitted, true);

    const otherLogin = decideAccess({
      deployed: true,
      ownerId: claimed.ownerId,
      identity: person(2002),
      surface: "login",
    });
    const otherCredentials = decideAccess({
      deployed: true,
      ownerId: claimed.ownerId,
      identity: person(2002),
      surface: "admin",
    });
    const lostRace = claimAgainst(claimed.ownerId, 2002);
    assert.equal(otherLogin.allow, false);
    if (!otherLogin.allow) assert.equal(otherLogin.status, 403);
    assert.equal(otherCredentials.allow, false);
    assert.deepEqual(lostRace, { ownerId: 1001, admitted: false });
  });

  it("ignores a code word: a teammate is refused by identity before any shared secret is checked", () => {
    const teammate = decideAccess({ deployed: true, ownerId: 1001, identity: person(2002), surface: "admin" });
    assert.equal(teammate.allow, false);
    if (!teammate.allow) assert.equal(teammate.status, 403);
    const owner = decideAccess({ deployed: true, ownerId: 1001, identity: person(1001), surface: "admin" });
    assert.equal(owner.allow, true);
  });

  it("keeps a credential change closed until the stored owner claims, then refuses any other userId even with the code word", () => {
    const beforeClaim = authorizeCredentialChange({
      deployed: true,
      ownerKnown: true,
      ownerId: null,
      identity: person(1001),
      codeAccepted: true,
    });
    assert.equal(beforeClaim.allow, false);
    if (!beforeClaim.allow) {
      assert.equal(beforeClaim.status, 403);
      assert.equal(beforeClaim.reason, "owner");
    }

    const login = decideAccess({ deployed: true, ownerId: null, identity: person(1001), surface: "login" });
    assert.deepEqual(login, { allow: true, claim: true });
    const claimed = claimAgainst(null, 1001);
    assert.deepEqual(claimed, { ownerId: 1001, admitted: true });

    const teammate = authorizeCredentialChange({
      deployed: true,
      ownerKnown: true,
      ownerId: claimed.ownerId,
      identity: person(2002),
      codeAccepted: true,
    });
    const teammateWhenHostLooksLocal = authorizeCredentialChange({
      deployed: false,
      ownerKnown: true,
      ownerId: claimed.ownerId,
      identity: person(2002),
      codeAccepted: true,
    });
    assert.equal(teammate.allow, false);
    assert.equal(teammateWhenHostLooksLocal.allow, false);
    if (!teammate.allow) {
      assert.equal(teammate.status, 403);
      assert.equal(teammate.reason, "owner");
    }

    const ownerWrongCode = authorizeCredentialChange({
      deployed: true,
      ownerKnown: true,
      ownerId: claimed.ownerId,
      identity: person(1001),
      codeAccepted: false,
    });
    assert.deepEqual(ownerWrongCode, { allow: false, status: 401, reason: "code" });

    const owner = authorizeCredentialChange({
      deployed: true,
      ownerKnown: true,
      ownerId: claimed.ownerId,
      identity: person(1001),
      codeAccepted: true,
    });
    assert.deepEqual(owner, { allow: true });

    const lookupFailed = authorizeCredentialChange({
      deployed: true,
      ownerKnown: false,
      ownerId: 1001,
      identity: person(1001),
      codeAccepted: true,
    });
    assert.equal(lookupFailed.allow, false);
    if (!lookupFailed.allow) assert.equal(lookupFailed.reason, "owner");

    const local = authorizeCredentialChange({
      deployed: false,
      ownerKnown: true,
      ownerId: null,
      identity: person(0),
      codeAccepted: true,
    });
    assert.deepEqual(local, { allow: true });
  });
});
