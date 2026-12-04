"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import {
  readApiConfig,
  writeApiConfig,
  type ApiConfig,
} from "@/lib/api-config";
import {
  newId,
  readThreads,
  titleFromPrompt,
  writeThreads,
  type ChatMessage,
  type Thread,
} from "@/lib/threads";
import { DEFAULT_MODEL } from "@/lib/constants";
import { ApiSetup } from "./api-setup";
import { ChatShell } from "./chat-shell";

export function ChatApp({
  email,
  name,
  image,
}: {
  email: string;
  name?: string | null;
  image?: string | null;
}) {
  const [hydrated, setHydrated] = useState(false);
  const [config, setConfig] = useState<ApiConfig | null>(null);
  const [setupOpen, setSetupOpen] = useState(false);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const stored = readApiConfig();
    setConfig(stored);
    setSetupOpen(!stored);
    const existing = readThreads().sort((a, b) => b.updatedAt - a.updatedAt);
    setThreads(existing);
    setActiveId(existing[0]?.id ?? null);
    setHydrated(true);
  }, []);

  const persist = useCallback((updater: (prev: Thread[]) => Thread[]) => {
    setThreads((prev) => {
      const sorted = updater(prev).sort((a, b) => b.updatedAt - a.updatedAt);
      writeThreads(sorted);
      return sorted;
    });
  }, []);

  function handleSaveConfig(next: ApiConfig) {
    writeApiConfig(next);
    setConfig(next);
    setSetupOpen(false);
  }

  function handleNew() {
    setActiveId(null);
  }

  function handleDelete(id: string) {
    persist((prev) => prev.filter((t) => t.id !== id));
    if (activeId === id) {
      const remaining = threads.filter((t) => t.id !== id);
      setActiveId(remaining[0]?.id ?? null);
    }
  }

  function handleStop() {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  }

  async function handleSend(text: string) {
    if (!config || streaming) return;

    let thread = threads.find((t) => t.id === activeId);
    if (!thread) {
      thread = {
        id: newId(),
        title: titleFromPrompt(text),
        messages: [],
        updatedAt: Date.now(),
      };
    }

    const userMessage: ChatMessage = {
      id: newId(),
      role: "user",
      content: text,
    };
    const assistantMessage: ChatMessage = {
      id: newId(),
      role: "assistant",
      content: "",
    };

    const pending: Thread = {
      ...thread,
      title: thread.messages.length === 0 ? titleFromPrompt(text) : thread.title,
      messages: [...thread.messages, userMessage, assistantMessage],
      updatedAt: Date.now(),
    };

    persist((prev) => {
      const exists = prev.some((t) => t.id === pending.id);
      return exists
        ? prev.map((t) => (t.id === pending.id ? pending : t))
        : [pending, ...prev];
    });
    setActiveId(pending.id);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let timedOut = false;
    const watchdog = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 45_000);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        signal: controller.signal,
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model || DEFAULT_MODEL,
          stream: true,
          completionsUrl: config.completionsUrl,
          messages: pending.messages
            .filter((m) => m.id !== assistantMessage.id)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        const errText = await readErrorBody(response);
        throw new Error(errText || `HTTP ${response.status}`);
      }

      if (!response.body) {
        throw new Error("Empty response from /api/chat.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assembled = "";

      const paint = (chunk: string) => {
        assembled += chunk;
        window.clearTimeout(watchdog);
        persist((prev) =>
          prev.map((t) =>
            t.id === pending.id
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === assistantMessage.id ? { ...m, content: assembled } : m,
                  ),
                  updatedAt: Date.now(),
                }
              : t,
          ),
        );
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith(":")) continue;
          if (!trimmed.startsWith("data:")) {
            const maybeJson = parseCompletionJson(trimmed);
            if (maybeJson.error) throw new Error(maybeJson.error);
            if (maybeJson.text) paint(maybeJson.text);
            continue;
          }
          const data = trimmed.slice(5).trim();
          if (data === "[DONE]") continue;
          const parsed = parseCompletionJson(data);
          if (parsed.error) throw new Error(parsed.error);
          if (parsed.text) paint(parsed.text);
        }
      }

      if (!assembled) {
        paint("The model returned an empty completion. Check the model name and API key.");
      }
    } catch (error) {
      if ((error as Error).name === "AbortError") {
        if (!timedOut) return;
        persist((prev) =>
          prev.map((t) =>
            t.id === pending.id
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === assistantMessage.id && !m.content
                      ? {
                          ...m,
                          content:
                            "No tokens in 45s. Check the LiteLLM key, model name (default qwen3-coder), and that api.maziz.me is up.",
                        }
                      : m,
                  ),
                }
              : t,
          ),
        );
        return;
      }
      const message = error instanceof Error ? error.message : "Request failed.";
      persist((prev) =>
        prev.map((t) =>
          t.id === pending.id
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === assistantMessage.id
                    ? { ...m, content: `Request failed.\n${message}` }
                    : m,
                ),
              }
            : t,
        ),
      );
    } finally {
      window.clearTimeout(watchdog);
      setStreaming(false);
      abortRef.current = null;
      const latest = readThreads();
      setThreads([...latest].sort((a, b) => b.updatedAt - a.updatedAt));
    }
  }

  if (!hydrated) {
    return (
      <main className="grid-bg grid min-h-[100dvh] place-items-center">
        <p className="font-mono text-sm text-[color:var(--color-accent)]">booting…</p>
      </main>
    );
  }

  if (setupOpen || !config) {
    return <ApiSetup initial={config} onSave={handleSaveConfig} />;
  }

  return (
    <ChatShell
      userEmail={email}
      userName={name}
      userImage={image}
      threads={threads}
      activeId={activeId}
      streaming={streaming}
      onSelect={setActiveId}
      onNew={handleNew}
      onDelete={handleDelete}
      onSend={handleSend}
      onStop={handleStop}
      onSignOut={() => signOut({ callbackUrl: "/login" })}
      onOpenSettings={() => setSetupOpen(true)}
    />
  );
}

async function readErrorBody(response: Response) {
  const raw = await Promise.race([
    response.text(),
    new Promise<string>((resolve) => {
      window.setTimeout(() => resolve(""), 4000);
    }),
  ]);
  if (!raw) return `HTTP ${response.status}`;
  const parsed = parseCompletionJson(raw);
  return parsed.error || raw.slice(0, 2000);
}

function parseCompletionJson(raw: string): { text?: string; error?: string } {
  try {
    const json = JSON.parse(raw) as {
      error?: { message?: string } | string;
      choices?: Array<{
        delta?: { content?: string };
        message?: { content?: string };
      }>;
    };
    if (typeof json.error === "string" && json.error.trim()) {
      return { error: json.error };
    }
    if (json.error && typeof json.error === "object" && json.error.message) {
      return { error: json.error.message };
    }
    const piece =
      json.choices?.[0]?.delta?.content ?? json.choices?.[0]?.message?.content ?? "";
    return piece ? { text: piece } : {};
  } catch {
    return {};
  }
}
