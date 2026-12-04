import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { ALLOWED_EMAIL } from "@/lib/constants";
import {
  discardLocalAuthUrlInProduction,
  isLocalHost,
  publicOrigin,
} from "@/lib/auth-url";

discardLocalAuthUrlInProduction();

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: { params: { prompt: "select_account" } },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      const email = user.email?.trim().toLowerCase();
      return email === ALLOWED_EMAIL;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        token.email = user.email.trim().toLowerCase();
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.email = String(token.email ?? session.user.email ?? "")
          .trim()
          .toLowerCase();
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      const origin = isLocalHost(baseUrl)
        ? publicOrigin()
        : baseUrl.replace(/\/$/, "");
      if (url.startsWith("/")) return `${origin}${url}`;
      try {
        const next = new URL(url);
        if (isLocalHost(next.origin)) {
          return `${origin}${next.pathname}${next.search}`;
        }
        if (next.origin === origin) return next.toString();
      } catch {
        /* fall through */
      }
      return origin;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
});
