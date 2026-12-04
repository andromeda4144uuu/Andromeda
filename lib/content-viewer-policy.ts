/**
 * Admin pages and /api/admin/* admit only the app owner.
 * The CMS password and the reset code word stay a second check in the routes.
 * On a published app the owner is the first Cursor person who passes that login.
 * Their user id is stored in Postgres. It is not an env secret and not in the repo.
 * Until that claim, nobody is owner and admin stays closed except the login itself.
 * Local `next dev` keeps the simulated person and does not write an owner row.
 */

export type Viewer = {
  verified: boolean;
  kind?: string;
  userId?: number;
};

export type AccessSurface = "admin" | "login";

export type AccessDecision =
  | { allow: true; claim: boolean }
  | { allow: false; status: 401 | 403 };

/** Read by dynamic key so Next does not inline the value at build time. */
function hostEnv(name: "CURSOR_APP_ID" | "VERCEL") {
  const env = process.env;
  const value = env[name];
  return typeof value === "string" ? value.trim() : "";
}

/** Published and preview hosts set one of these. A local `next dev` sets neither. */
export function identityHostIsDeployed() {
  return hostEnv("CURSOR_APP_ID") !== "" || hostEnv("VERCEL") !== "";
}

/** A real Cursor user id. The local simulated person is 0 and cannot claim. */
export function isSafeOwnerId(id: number | undefined): id is number {
  return typeof id === "number" && Number.isSafeInteger(id) && id > 0;
}

/** Any verified person. The About probe uses this; admin routes use `decideAccess`. */
export function isContentPerson(identity: { verified: boolean; kind?: string }) {
  return identity.verified === true && identity.kind === "person";
}

/**
 * Who may open admin, or who may try the CMS login.
 * An API key is never the owner, even when its owner field names the person who made the key.
 * `claim` is only the first successful login, and only for a real user id.
 */
export function decideAccess(input: {
  deployed: boolean;
  ownerId: number | null;
  identity: Viewer;
  surface: AccessSurface;
}): AccessDecision {
  if (!isContentPerson(input.identity)) return { allow: false, status: 401 };
  if (!input.deployed) return { allow: true, claim: false };

  const userId = input.identity.userId;
  if (input.ownerId === null) {
    if (input.surface === "login" && isSafeOwnerId(userId)) return { allow: true, claim: true };
    return { allow: false, status: 403 };
  }
  if (!isSafeOwnerId(userId) || userId !== input.ownerId) return { allow: false, status: 403 };
  return { allow: true, claim: false };
}

/**
 * Result of the atomic insert. The row that is already stored wins.
 * A later user id is refused even when the password was correct.
 */
export function claimAgainst(existing: number | null, userId: number) {
  if (!isSafeOwnerId(userId)) return { ownerId: existing, admitted: false };
  const ownerId = existing ?? userId;
  return { ownerId, admitted: ownerId === userId };
}

export type CredentialChangeDecision =
  | { allow: true }
  | { allow: false; status: 401 | 403; reason: "owner" }
  | { allow: false; status: 401; reason: "code" };

/**
 * A credential change needs the stored owner, then the code word.
 * Until the first login claims an owner, the change stays closed on a deployed host.
 * A stored owner must match this user id even when the code word is correct.
 * Local dev, with no owner row, still admits the simulated person and then the code word.
 * A failed owner lookup stays closed.
 */
export function authorizeCredentialChange(input: {
  deployed: boolean;
  ownerKnown: boolean;
  ownerId: number | null;
  identity: Viewer;
  codeAccepted: boolean;
}): CredentialChangeDecision {
  if (!input.ownerKnown) return { allow: false, status: 403, reason: "owner" };

  if (input.ownerId !== null) {
    if (!isSafeOwnerId(input.ownerId)) return { allow: false, status: 403, reason: "owner" };
    if (!isContentPerson(input.identity) || !isSafeOwnerId(input.identity.userId)) {
      return { allow: false, status: 401, reason: "owner" };
    }
    if (input.identity.userId !== input.ownerId) return { allow: false, status: 403, reason: "owner" };
  } else {
    const access = decideAccess({
      deployed: input.deployed,
      ownerId: null,
      identity: input.identity,
      surface: "admin",
    });
    if (!access.allow) return { allow: false, status: access.status, reason: "owner" };
  }

  if (!input.codeAccepted) return { allow: false, status: 401, reason: "code" };
  return { allow: true };
}

export function viewerDenied(status: 401 | 403 | 500) {
  return Response.json(
    { error: status === 500 ? "Не удалось войти" : "Нужен вход" },
    {
      status,
      headers: {
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    },
  );
}
