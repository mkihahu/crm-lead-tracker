import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getSession } from "@/lib/session";

export const metadata = {
  title: "Login | Josmart CRM",
};

export default async function LoginPage() {
  const session = await getSession();

  if (session) {
    redirect("/");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <section className="w-full max-w-sm rounded-lg border border-border bg-surface p-5 shadow-sm">
        <div className="mb-6">
          <div className="grid size-10 place-items-center rounded-md bg-brand text-sm font-semibold text-brand-foreground">
            J
          </div>
          <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-muted">
            Josmart CRM
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Sign in to continue
          </h1>
        </div>
        <LoginForm />
      </section>
    </main>
  );
}
