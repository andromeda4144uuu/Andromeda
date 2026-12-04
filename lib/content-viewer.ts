import { getIdentity, type IdentityRequest } from "../cursor/identity";
import { lookupStoredOwner } from "@/lib/admin-owner";
import {
  decideAccess,
  identityHostIsDeployed,
  viewerDenied,
  type AccessSurface,
} from "@/lib/content-viewer-policy";

export async function gateViewer(request: IdentityRequest, surface: AccessSurface) {
  const identity = await getIdentity(request);
  const deployed = identityHostIsDeployed();
  let ownerId: number | null = null;
  if (deployed) {
    const lookup = await lookupStoredOwner();
    if (!lookup.ok) return { ok: false as const, response: viewerDenied(surface === "login" ? 500 : 403) };
    ownerId = lookup.ownerId;
  }
  const decision = decideAccess({ deployed, ownerId, identity, surface });
  if (!decision.allow) return { ok: false as const, response: viewerDenied(decision.status) };
  return { ok: true as const, identity, claim: decision.claim };
}

export async function requireContentViewer(request: IdentityRequest) {
  const gate = await gateViewer(request, "admin");
  if (!gate.ok) return gate.response;
  return gate.identity;
}
