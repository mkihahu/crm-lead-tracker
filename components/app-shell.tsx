"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/login/actions";

const navItems = [
  { href: "/", label: "Dashboard", countKey: null },
  { href: "/contacts", label: "Contacts", countKey: "contacts" },
  { href: "/deals", label: "Deals", countKey: "deals" },
] as const;

export function AppShell({
  children,
  contactCount,
  dealCount,
}: {
  children: React.ReactNode;
  contactCount?: number;
  dealCount?: number;
}) {
  const pathname = usePathname();
  const counts = {
    contacts: contactCount,
    deals: dealCount,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[260px_1fr]">
        <aside className="border-b border-border bg-surface lg:border-b-0 lg:border-r">
          <div className="flex h-full flex-col gap-6 px-4 py-4 lg:fixed lg:inset-y-0 lg:w-[260px]">
            <div className="flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-md bg-brand text-sm font-semibold text-brand-foreground">
                J
              </div>
              <div>
                <p className="text-sm font-semibold leading-5">Josmart CRM</p>
                <p className="text-xs leading-5 text-muted">Sales workspace</p>
              </div>
            </div>

            <nav aria-label="Primary" className="flex gap-2 lg:flex-col">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const count = item.countKey ? counts[item.countKey] : undefined;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center justify-between rounded-md border px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? "border-border bg-surface-muted text-foreground"
                        : "border-transparent text-muted hover:bg-surface-muted hover:text-foreground"
                    }`}
                  >
                    <span>{item.label}</span>
                    {typeof count === "number" ? (
                      <span className="rounded-full bg-surface px-2 py-0.5 text-xs text-muted">
                        {count}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto hidden rounded-lg border border-border bg-surface-muted p-3 lg:block">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Workspace
              </p>
              <p className="mt-2 text-sm font-medium">Josmart Growth</p>
              <p className="mt-1 text-xs leading-5 text-muted">
                Local CRM foundation
              </p>
              <form action={logout} className="mt-3">
                <button
                  type="submit"
                  className="w-full rounded-md border border-border bg-surface px-3 py-2 text-left text-sm font-medium text-muted transition hover:text-foreground"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </aside>

        <main className="min-w-0 px-4 py-5 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
