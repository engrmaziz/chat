import { auth, signIn } from "@/auth";
import { redirect } from "next/navigation";
import { ALLOWED_EMAIL } from "@/lib/constants";
import { LoginCard } from "@/components/login-card";

type Search = Promise<{ error?: string }>;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Search;
}) {
  const session = await auth();
  if (session?.user?.email) redirect("/");

  const params = await searchParams;
  const denied =
    params.error === "AccessDenied" || params.error === "Configuration";

  async function googleSignIn() {
    "use server";
    await signIn("google", { redirectTo: "/" });
  }

  return (
    <LoginCard
      action={googleSignIn}
      denied={denied}
      allowedEmail={ALLOWED_EMAIL}
    />
  );
}
