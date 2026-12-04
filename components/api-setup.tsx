"use client";

import { useMemo, useState } from "react";
import {
  completionsFromBase,
  emptyConfig,
  type ApiConfig,
} from "@/lib/api-config";

export function ApiSetup({
  initial,
  onSave,
}: {
  initial?: ApiConfig | null;
  onSave: (config: ApiConfig) => void;
}) {
  const seed = initial ?? emptyConfig;
  const [baseUrl, setBaseUrl] = useState(seed.baseUrl);
  const [completionsUrl, setCompletionsUrl] = useState(seed.completionsUrl);
  const [apiKey, setApiKey] = useState(seed.apiKey);
  const [model, setModel] = useState(seed.model);
  const [syncPath, setSyncPath] = useState(true);
  const [error, setError] = useState("");

  const ready = useMemo(
    () =>
      Boolean(
        baseUrl.trim() && completionsUrl.trim() && apiKey.trim() && model.trim(),
      ),
    [baseUrl, completionsUrl, apiKey, model],
  );

  function onBase(value: string) {
    setBaseUrl(value);
    if (syncPath) setCompletionsUrl(completionsFromBase(value));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const completions = new URL(completionsUrl.trim());
      if (completions.protocol !== "https:" && completions.hostname !== "localhost") {
        throw new Error("Completions URL must be HTTPS.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid URL.");
      return;
    }
    if (!apiKey.trim()) {
      setError("API key is required. Requests use Authorization: Bearer <key>.");
      return;
    }
    if (!model.trim()) {
      setError("Model is required.");
      return;
    }
    onSave({
      baseUrl: baseUrl.trim().replace(/\/+$/, ""),
      completionsUrl: completionsUrl.trim(),
      apiKey: apiKey.trim(),
      model: model.trim(),
    });
  }

  return (
    <main className="grid-bg flex min-h-[100dvh] items-center justify-center px-4 py-10">
      <form
        onSubmit={submit}
        className="card-bracket is-featured w-full max-w-lg px-7 py-8 sm:px-9"
      >
        <p className="eyebrow">Endpoint</p>
        <h1 className="font-display mt-2 text-3xl font-bold tracking-tight">
          Connect the model
        </h1>
        <p className="mt-3 text-[color:var(--color-text-secondary)]">
          After Google, the portal talks to your OpenAI-compatible API with a Bearer token. The key stays in this browser.
        </p>

        <label className="mt-6 block text-sm font-medium">
          Base URL
          <input
            className="input mt-2"
            value={baseUrl}
            onChange={(e) => onBase(e.target.value)}
            placeholder="https://api.maziz.me"
            autoComplete="off"
            required
          />
        </label>

        <label className="mt-4 block text-sm font-medium">
          Completions URL
          <input
            className="input mt-2 font-mono text-sm"
            value={completionsUrl}
            onChange={(e) => {
              setSyncPath(false);
              setCompletionsUrl(e.target.value);
            }}
            placeholder="https://api.maziz.me/v1/chat/completions"
            autoComplete="off"
            required
          />
        </label>

        <label className="mt-4 block text-sm font-medium">
          Model
          <input
            className="input mt-2 font-mono text-sm"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="qwen3-coder"
            autoComplete="off"
            required
          />
        </label>

        <label className="mt-4 block text-sm font-medium">
          API key
          <input
            className="input mt-2 font-mono text-sm"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Bearer token — stored locally"
            autoComplete="off"
            required
          />
        </label>

        <p className="mt-3 font-mono text-[11px] text-[color:var(--color-text-secondary)]">
          Authorization: Bearer {apiKey ? "••••••••" : "API_KEY"}
        </p>

        {error ? (
          <p role="alert" className="mt-4 text-sm text-[color:var(--color-danger)]">
            {error}
          </p>
        ) : null}

        <button type="submit" className="btn btn-primary mt-6 w-full" disabled={!ready}>
          Authenticate and open chat
        </button>
      </form>
    </main>
  );
}
