import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MAK Chat · chat.maziz.me",
  description: "Private ChatGPT-style portal for maziz.me.",
  applicationName: "MAK Chat",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "32x32" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
