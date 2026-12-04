/** Host without a default port, so `example.com:443` matches `example.com`. */
function bareHost(value: string | null) {
  const first = value?.split(",")[0]?.trim() ?? "";
  if (!first) return "";
  try {
    const url = new URL(first.includes("://") ? first : `http://${first}`);
    const port = url.port;
    const name = url.hostname.toLowerCase();
    if (port === "" || port === "80" || port === "443") return name;
    return `${name}:${port}`;
  } catch {
    return "";
  }
}

/**
 * Browser CSRF check for the admin routes.
 * `Sec-Fetch-Site: same-origin` is a forbidden header, so a page on this app
 * can send it and a third-party page cannot. Behind the apps proxy `Host` is
 * often the internal address while `Origin` stays the public host; Next itself
 * compares `x-forwarded-host` first for that reason.
 */
export function originAllowed(headers: { get(name: string): string | null }) {
  const site = headers.get("sec-fetch-site");
  if (site === "same-origin") return true;
  if (site) return false;

  const origin = headers.get("origin");
  if (!origin) return false;
  let originHost = "";
  try {
    originHost = bareHost(new URL(origin).host);
  } catch {
    return false;
  }
  if (!originHost) return false;
  const forwarded = bareHost(headers.get("x-forwarded-host"));
  if (forwarded) return originHost === forwarded;
  return originHost === bareHost(headers.get("host"));
}
