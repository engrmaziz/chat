import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ALLOWED_EMAIL } from "@/lib/constants";
import { ChatApp } from "@/components/chat-app";
import { Providers } from "@/components/providers";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");
  if (session.user.email.toLowerCase() !== ALLOWED_EMAIL) redirect("/login");

  return (
    <Providers session={session}>
      <ChatApp
        email={session.user.email}
        name={session.user.name}
        image={session.user.image}
      />
    </Providers>
  );
}
