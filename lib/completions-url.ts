const PRIVATE_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);

function isPrivateIpv4(host: string) {
  const m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(host);
  if (!m) return false;
  const a = Number(m[1]);
  const b = Number(m[2]);
  if (a === 10 || a === 127) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 169 && b === 254) return true;
  return false;
}

export function sanitizeCompletionsUrl(raw: string) {
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    throw new Error("Completions URL is not valid.");
  }

  const allowHttpLocal =
    process.env.NODE_ENV !== "production" &&
    parsed.protocol === "http:" &&
    PRIVATE_HOSTS.has(parsed.hostname);

  if (parsed.protocol !== "https:" && !allowHttpLocal) {
    throw new Error("Completions URL must use HTTPS.");
  }

  if (PRIVATE_HOSTS.has(parsed.hostname) || isPrivateIpv4(parsed.hostname)) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Completions URL host is not allowed.");
    }
  }

  return parsed.toString();
}
