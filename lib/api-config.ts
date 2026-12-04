"use client";

import {
  API_CONFIG_KEY,
  DEFAULT_BASE_URL,
  DEFAULT_COMPLETIONS_URL,
  DEFAULT_MODEL,
} from "./constants";

export type ApiConfig = {
  baseUrl: string;
  completionsUrl: string;
  apiKey: string;
  model: string;
};

export const emptyConfig: ApiConfig = {
  baseUrl: DEFAULT_BASE_URL,
  completionsUrl: DEFAULT_COMPLETIONS_URL,
  apiKey: "",
  model: DEFAULT_MODEL,
};

export function readApiConfig(): ApiConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(API_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ApiConfig>;
    if (!parsed.apiKey?.trim() || !parsed.completionsUrl?.trim()) return null;
    return {
      baseUrl: parsed.baseUrl?.trim() || DEFAULT_BASE_URL,
      completionsUrl: parsed.completionsUrl.trim(),
      apiKey: parsed.apiKey.trim(),
      model: parsed.model?.trim() || DEFAULT_MODEL,
    };
  } catch {
    return null;
  }
}

export function writeApiConfig(config: ApiConfig) {
  localStorage.setItem(API_CONFIG_KEY, JSON.stringify(config));
}

export function clearApiConfig() {
  localStorage.removeItem(API_CONFIG_KEY);
}

export function completionsFromBase(baseUrl: string) {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  return `${trimmed}/v1/chat/completions`;
}
