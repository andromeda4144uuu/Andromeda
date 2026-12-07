import { connection } from "next/server";
import { authenticateAdmin, loginConfiguration } from "@/lib/admin-credentials";
import { hostMissingSettingsMessage } from "@/lib/admin-password";
import { claimOwnerUserId } from "@/lib/admin-owner";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/admin-session";
import { gateViewer } from "@/lib/content-viewer";
import { isSafeOwnerId } from "@/lib/content-viewer-policy";
import { readBoundedJson } from "@/lib/request-body";
import { seedAdminIfNeeded } from "@/lib/admin-credentials";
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
  const gate = await gateViewer(request, "login");
  if (!gate.ok) return gate.response;
  if (!sameOrigin(request) || !acceptsJson(request)) return noStore({ error: "Неверный логин или пароль" }, 401);

  const body = await readBoundedJson(request, 8_000);
  let username = "";
  let password = "";
  if (body.ok && body.value && typeof body.value === "object") {
    const record = body.value as { username?: unknown; password?: unknown };
    username = typeof record.username === "string" ? record.username : "";
    password = typeof record.password === "string" ? record.password : "";
  }

  await seedAdminIfNeeded().catch(console.error);
  const configuration = await loginConfiguration();
  if (!configuration.ok) {
    console.error(`admin login: host is missing ${configuration.missing.join(", ")}`);
    return noStore({ error: hostMissingSettingsMessage(configuration.missing) }, 503);
  }

  const actor = loginActorKey(request, username);
  if (await loginBlocked(actor)) return noStore({ error: "Слишком много попыток. Подождите 15 минут." }, 429);

  const tooLong = username.trim().length > 80 || password.trim().length > 200;
  const ok = await authenticateAdmin(tooLong ? "x" : username, tooLong ? "x" : password);
  if (tooLong || !ok) {
    await noteLoginFailure(actor);
    return noStore({ error: "Неверный логин или пароль" }, 401);
  }

  if (gate.claim) {
    const userId = gate.identity.verified && gate.identity.kind === "person" ? gate.identity.userId : 0;
    if (!isSafeOwnerId(userId)) return noStore({ error: "Не удалось войти" }, 500);
    try {
      const claimed = await claimOwnerUserId(userId);
      if (!claimed.admitted) return noStore({ error: "Нужен вход" }, 403);
    } catch {
      return noStore({ error: "Не удалось войти" }, 500);
    }
  }

  await noteLoginSuccess(actor);
  let session: Awaited<ReturnType<typeof createSessionToken>>;
  try {
    session = await createSessionToken();
  } catch {
    return noStore({ error: "Не удалось войти" }, 500);
  }
  const response = noStore({ ok: true });
  response.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(session.maxAge));
  return response;
}
