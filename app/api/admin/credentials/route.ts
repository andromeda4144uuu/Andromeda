import { connection } from "next/server";
import { checkResetCode, credentialChangeError } from "@/lib/admin-password";
import { saveAdminCredentials } from "@/lib/admin-credentials";
import { lookupStoredOwner } from "@/lib/admin-owner";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/admin-session";
import { requireContentViewer } from "@/lib/content-viewer";
import { authorizeCredentialChange, identityHostIsDeployed } from "@/lib/content-viewer-policy";
import { readBoundedJson } from "@/lib/request-body";
import {
  acceptsJson,
  loginActorKey,
  loginBlocked,
  noteLoginFailure,
  noteLoginSuccess,
  noStore,
  sameOrigin,
} from "@/lib/admin-http";

export async function POST(request: Request) {
  await connection();
  const viewer = await requireContentViewer(request);
  if (viewer instanceof Response) return viewer;
  if (!sameOrigin(request) || !acceptsJson(request)) {
    return noStore({ error: "Не удалось сменить логин и пароль" }, 401);
  }

  const parsed = await readBoundedJson(request, 8_000);
  if (!parsed.ok || !parsed.value || typeof parsed.value !== "object") {
    return noStore({ error: "Не удалось сменить логин и пароль" }, 400);
  }
  const body = parsed.value as { code?: unknown; username?: unknown; password?: unknown };
  const code = typeof body.code === "string" ? body.code : "";
  const username = typeof body.username === "string" ? body.username : "";
  const password = typeof body.password === "string" ? body.password : "";

  const actor = loginActorKey(request, "credential-reset");
  if (await loginBlocked(actor)) return noStore({ error: "Слишком много попыток. Подождите 15 минут." }, 429);

  const codeStatus = checkResetCode(code);
  const stored = await lookupStoredOwner();
  const decision = authorizeCredentialChange({
    deployed: identityHostIsDeployed(),
    ownerKnown: stored.ok,
    ownerId: stored.ok ? stored.ownerId : null,
    identity: viewer,
    codeAccepted: code.length <= 200 && codeStatus === "accepted",
  });
  if (!decision.allow) {
    const failure = credentialChangeError({
      reason: decision.reason,
      status: decision.status,
      codeStatus,
    });
    if (failure.countFailure) await noteLoginFailure(actor);
    else if (codeStatus === "missing" && decision.reason === "code") {
      console.error("admin credentials: host is missing ADMIN_RESET_CODE");
    }
    return noStore({ error: failure.error }, failure.status);
  }

  try {
    const saved = await saveAdminCredentials(username, password);
    if (!saved.ok) return noStore({ error: saved.error }, 400);
  } catch {
    return noStore({ error: "Не удалось сохранить" }, 500);
  }

  await noteLoginSuccess(actor);
  const response = noStore({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return response;
}
