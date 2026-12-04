"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ChatMessage, Thread } from "@/lib/threads";
import {
  GearIcon,
  MenuIcon,
  PlusIcon,
  SendIcon,
  SignOutIcon,
  StopIcon,
  TrashIcon,
} from "./icons";

export function ChatShell({
  userEmail,
  userName,
  userImage,
  threads,
  activeId,
  streaming,
  onSelect,
  onNew,
  onDelete,
  onSend,
  onStop,
  onSignOut,
  onOpenSettings,
}: {
  userEmail: string;
  userName?: string | null;
  userImage?: string | null;
  threads: Thread[];
  activeId: string | null;
  streaming: boolean;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onSend: (text: string) => void;
  onStop: () => void;
  onSignOut: () => void;
  onOpenSettings: () => void;
}) {
  const [navOpen, setNavOpen] = useState(false);
  const active = threads.find((t) => t.id === activeId) ?? null;

  return (
    <div className="grid-bg flex h-[100dvh] overflow-hidden">
      {navOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          aria-label="Close sidebar"
          onClick={() => setNavOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-[color:var(--color-border-default)] bg-[color:var(--color-bg-elevated)]/90 backdrop-blur-[18px] transition-transform md:static md:translate-x-0 ${
          navOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex items-center gap-3 px-4 py-4">
          <Image
            src="/mak-dark.webp"
            alt="MAK"
            width={88}
            height={48}
            className="h-10 w-auto mix-blend-screen"
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[color:var(--color-accent)]">
            chat.maziz.me
          </span>
        </div>
        <div className="px-3">
          <button type="button" className="btn btn-secondary w-full" onClick={onNew}>
            <PlusIcon />
            New chat
          </button>
        </div>
        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-2 pb-4">
          {threads.length === 0 ? (
            <p className="px-3 pt-6 text-sm text-[color:var(--color-text-secondary)]">
              No threads yet.
            </p>
          ) : (
            threads.map((thread) => (
              <div
                key={thread.id}
                className={`group flex items-center rounded-[var(--radius-md)] ${
                  thread.id === activeId
                    ? "bg-[color:var(--color-accent)]/12"
                    : "hover:bg-white/4"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelect(thread.id);
                    setNavOpen(false);
                  }}
                  className="min-w-0 flex-1 truncate px-3 py-2.5 text-left text-sm"
                >
                  {thread.title}
                </button>
                <button
                  type="button"
                  className="mr-1 hidden rounded-full p-2 text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-danger)] group-hover:block"
                  aria-label="Delete chat"
                  onClick={() => onDelete(thread.id)}
                >
                  <TrashIcon />
                </button>
              </div>
            ))
          )}
        </nav>
        <div className="border-t border-[color:var(--color-border-default)] p-3">
          <div className="flex items-center gap-2 px-1 py-1">
            {userImage ? (
              <Image
                src={userImage}
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 rounded-full"
              />
            ) : (
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[color:var(--color-accent)]/20 font-mono text-[10px] text-[color:var(--color-accent)]">
                MA
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{userName ?? "Operator"}</p>
              <p className="truncate font-mono text-[10px] text-[color:var(--color-text-secondary)]">
                {userEmail}
              </p>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" className="btn btn-ghost px-3 py-2 text-xs" onClick={onOpenSettings}>
              <GearIcon />
              API
            </button>
            <button type="button" className="btn btn-ghost px-3 py-2 text-xs" onClick={onSignOut}>
              <SignOutIcon />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-[color:var(--color-border-default)] px-3 md:hidden">
          <button
            type="button"
            className="icon-btn h-10 w-10"
            aria-label="Open chats"
            onClick={() => setNavOpen(true)}
          >
            <MenuIcon />
          </button>
          <span className="truncate font-display text-lg font-bold">
            {active?.title ?? "New chat"}
          </span>
        </header>
        <MessagePane messages={active?.messages ?? []} streaming={streaming} />
        <Composer streaming={streaming} onSend={onSend} onStop={onStop} empty={!active?.messages.length} />
      </section>
    </div>
  );
}

function MessagePane({
  messages,
  streaming,
}: {
  messages: ChatMessage[];
  streaming: boolean;
}) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, streaming]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <p className="eyebrow">MAK Chat</p>
        <h1 className="font-display mt-3 max-w-[16ch] text-4xl font-bold tracking-tight md:text-5xl">
          What can I help with?
        </h1>
        <p className="mt-4 max-w-[40ch] text-[color:var(--color-text-secondary)]">
          OpenAI-compatible completions. Fail closed. No demo theater.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6">
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4">
        {messages.map((message) =>
          message.role === "user" ? (
            <div key={message.id} className="flex justify-end">
              <div className="msg msg-user max-w-[80%]">{message.content}</div>
            </div>
          ) : (
            <div key={message.id} className="flex justify-start">
              <div className="msg msg-assistant msg-direct max-w-[90%] whitespace-pre-wrap">
                {message.content || (
                  <span className="font-mono text-xs text-[color:var(--color-accent)]">
                    streaming…
                  </span>
                )}
              </div>
            </div>
          ),
        )}
        <div ref={end} />
      </div>
    </div>
  );
}

function Composer({
  streaming,
  empty,
  onSend,
  onStop,
}: {
  streaming: boolean;
  empty: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  function submit() {
    const text = value.trim();
    if (!text || streaming) return;
    onSend(text);
    setValue("");
  }

  return (
    <div className={`shrink-0 px-4 pb-5 ${empty ? "pt-0" : "pt-2"}`}>
      <form
        className="composer mx-auto max-w-[760px]"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <textarea
          ref={ref}
          className="textarea"
          rows={1}
          value={value}
          placeholder="Message MAK…"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <button
          type={streaming ? "button" : "submit"}
          className="btn btn-primary min-h-11 px-4"
          aria-label={streaming ? "Stop" : "Send"}
          onClick={streaming ? onStop : undefined}
          disabled={!streaming && !value.trim()}
        >
          {streaming ? <StopIcon /> : <SendIcon />}
        </button>
      </form>
      <p className="mx-auto mt-2 max-w-[760px] text-center font-mono text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-text-secondary)]">
        Enter to send · Shift+Enter for newline
      </p>
    </div>
  );
}
