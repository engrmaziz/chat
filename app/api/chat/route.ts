import { auth } from "@/auth";
import { ALLOWED_EMAIL, DEFAULT_MODEL } from "@/lib/constants";
import { sanitizeCompletionsUrl } from "@/lib/completions-url";

export const runtime = "nodejs";

type IncomingMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

export async function POST(req: Request) {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (email !== ALLOWED_EMAIL) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const authorization = req.headers.get("authorization");
  if (!authorization?.toLowerCase().startsWith("bearer ")) {
    return Response.json(
      { error: "Bearer API key is required." },
      { status: 401 },
    );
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
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!Array.isArray(payload.messages) || payload.messages.length === 0) {
    return Response.json({ error: "messages[] is required." }, { status: 400 });
  }

  let completionsUrl: string;
  try {
    completionsUrl = sanitizeCompletionsUrl(String(payload.completionsUrl ?? ""));
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Invalid completions URL." },
      { status: 400 },
    );
  }

  const stream = payload.stream !== false;

  const upstream = await fetch(completionsUrl, {
    method: "POST",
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

  if (!upstream.ok) {
    const text = await upstream.text();
    return new Response(text || upstream.statusText, {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("content-type") ?? "text/plain" },
    });
  }

  if (!stream || !upstream.body) {
    const data = await upstream.text();
    return new Response(data, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      },
    });
  }

  return new Response(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
