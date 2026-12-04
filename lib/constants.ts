export const ALLOWED_EMAIL = (
  process.env.ALLOWED_EMAIL ?? "engrahmedrehan@gmail.com"
).toLowerCase();

export const DEFAULT_BASE_URL = "https://api.maziz.me";
export const DEFAULT_COMPLETIONS_URL =
  "https://api.maziz.me/v1/chat/completions";
export const DEFAULT_MODEL = "qwen3-coder";

export const API_CONFIG_KEY = "mak.chat.endpoint";
export const THREADS_KEY = "mak.chat.threads";
