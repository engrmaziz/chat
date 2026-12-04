import Image from "next/image";

export function LoginCard({
  action,
  denied,
  allowedEmail,
}: {
  action: () => Promise<void>;
  denied: boolean;
  allowedEmail: string;
}) {
  return (
    <main className="grid-bg relative isolate flex min-h-[100dvh] items-center justify-center px-4 py-10">
      <svg
        className="pointer-events-none absolute inset-0 -z-10 opacity-70"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <g fill="none" strokeWidth="0.6" opacity="0.5">
          <path stroke="#2ee6d6" d="M80 90 L220 160 L340 80 L520 210 L710 120 L880 240 L1080 90" />
          <path stroke="#e8b86d" d="M140 420 L310 330 L490 410 L640 300 L820 380 L1010 310" />
        </g>
      </svg>

      <section className="card-bracket is-featured w-full max-w-md px-7 py-8 sm:px-9 sm:py-10">
        <Image
          src="/mak-dark.webp"
          alt="MAK"
          width={160}
          height={90}
          className="mx-auto h-16 w-auto mix-blend-screen"
          priority
        />
        <p className="eyebrow mt-6 block text-center">chat.maziz.me</p>
        <h1 className="font-display mt-2 text-center text-3xl font-bold tracking-tight text-[color:var(--color-text-primary)]">
          Private portal
        </h1>
        <p className="mx-auto mt-3 max-w-[36ch] text-center text-[color:var(--color-text-secondary)]">
          Google sign-in only. Access is locked to a single account. Everyone else is refused.
        </p>

        {denied ? (
          <p
            role="alert"
            className="mt-5 rounded-[var(--radius-md)] border border-[color:var(--color-danger)]/40 bg-[color:var(--color-danger)]/10 px-4 py-3 text-sm"
          >
            Access denied. Only{" "}
            <span className="font-mono text-[color:var(--color-accent)]">{allowedEmail}</span>{" "}
            can open this portal.
          </p>
        ) : null}

        <form action={action} className="mt-7">
          <button type="submit" className="btn btn-primary w-full">
            <GoogleMark />
            Continue with Google
          </button>
        </form>
        <p className="mt-5 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-[color:var(--color-text-secondary)]">
          Allowlist · {allowedEmail}
        </p>
      </section>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.2C29.2 35.3 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.6 39.6 16.3 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.5 5.7-6.6 7.1l6.3 5.2C37.8 38.3 44 33 44 24c0-1.3-.1-2.3-.4-3.5z" />
    </svg>
  );
}
