const LOCAL_HOST = /localhost|127\.0\.0\.1/i;

function stripProtocol(host: string) {
  return host.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

/**
 * Auth.js treats AUTH_URL as the canonical origin for Google redirect_uri
 * and post-login redirects. A leftover localhost value on Vercel sends
 * chat.maziz.me users to http://localhost:3000.
 */
export function discardLocalAuthUrlInProduction() {
  const url = process.env.AUTH_URL ?? "";
  if (!url || !LOCAL_HOST.test(url)) return;
  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    delete process.env.AUTH_URL;
  }
}

export function publicOrigin(fallback?: string): string {
  const vercelHost =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
      : process.env.VERCEL_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;

  if (process.env.VERCEL && vercelHost) {
    return `https://${stripProtocol(vercelHost)}`;
  }

  const authUrl = process.env.AUTH_URL;
  if (authUrl && !LOCAL_HOST.test(authUrl)) {
    return authUrl.replace(/\/$/, "");
  }

  if (fallback && !LOCAL_HOST.test(fallback)) {
    return fallback.replace(/\/$/, "");
  }

  return "https://chat.maziz.me";
}

export function isLocalHost(url: string) {
  try {
    return LOCAL_HOST.test(new URL(url).hostname);
  } catch {
    return LOCAL_HOST.test(url);
  }
}
