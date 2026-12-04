import { auth } from "@/auth";
import { ALLOWED_EMAIL, DEFAULT_MODEL } from "@/lib/constants";
import { sanitizeCompletionsUrl } from "@/lib/completions-url";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type IncomingMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function extractUpstreamError(text: string) {
  try {
    const parsed = JSON.parse(text) as {
      error?: { message?: string } | string;
      message?: string;
    };
    if (typeof parsed.error === "string" && parsed.error.trim()) return parsed.error;
    if (parsed.error && typeof parsed.error === "object" && parsed.error.message) {
      return parsed.error.message;
    }
    if (parsed.message) return parsed.message;
  } catch {
    /* raw body */
  }
  return text.slice(0, 2000) || "Upstream request failed.";
}

export async function POST(req: Request) {
  const session = await auth();
  const email = session?.user?.email?.trim().toLowerCase();
  if (!email) {
    return jsonError("Unauthorized", 401);
  }
  if (email !== ALLOWED_EMAIL) {
    return jsonError("Forbidden", 403);
  }

  const authorization = req.headers.get("authorization");
  if (!authorization?.toLowerCase().startsWith("bearer ")) {
    return jsonError("Bearer API key is required.", 401);
  }

  let payload: {
    messages?: IncomingMessage[];
    model?: string;
    completionsUrl?: string;
    stream?: boolean;
  };

  try {
    payload = await req.json();
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }

  if (!Array.isArray(payload.messages) || payload.messages.length === 0) {
    return jsonError("messages[] is required.", 400);
  }

  let completionsUrl: string;
  try {
    completionsUrl = sanitizeCompletionsUrl(String(payload.completionsUrl ?? ""));
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Invalid completions URL.",
      400,
    );
  }

  const stream = payload.stream !== false;
  const upstreamAbort = AbortSignal.timeout(55_000);

  let upstream: Response;
  try {
    upstream = await fetch(completionsUrl, {
      method: "POST",
      signal: upstreamAbort,
      cache: "no-store",
      headers: {
        Authorization: authorization,
        "Content-Type": "application/json",
        Accept: stream ? "text/event-stream" : "application/json",
      },
      body: JSON.stringify({
        model: payload.model || DEFAULT_MODEL,
        messages: payload.messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        stream,
      }),
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return jsonError(
      timedOut
        ? "api.maziz.me did not respond in 55s."
        : "Could not reach the completions URL.",
      504,
    );
  }

  if (!upstream.ok) {
    const text = await upstream.text();
    return jsonError(extractUpstreamError(text), upstream.status);
  }

  const contentType = upstream.headers.get("content-type") ?? "";
  const isSse = contentType.includes("event-stream") || stream;

  if (!isSse || !upstream.body) {
    const data = await upstream.text();
    return new Response(data, {
      status: 200,
      headers: {
        "Content-Type": contentType || "application/json",
      },
    });
  }

  return new Response(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
