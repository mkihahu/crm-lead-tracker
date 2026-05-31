"use client";

import { useActionState } from "react";
import { type LoginState, login } from "@/app/login/actions";

const initialLoginState: LoginState = {
  message: "",
};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialLoginState);

  return (
    <form action={formAction} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium">Username</span>
        <input
          name="username"
          autoComplete="username"
          defaultValue="admin"
          className="mt-2 h-10 w-full rounded-md border border-border bg-surface px-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium">Password</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          defaultValue="admin123"
          className="mt-2 h-10 w-full rounded-md border border-border bg-surface px-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
        />
      </label>

      {state.message ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="h-10 w-full rounded-md bg-brand px-4 text-sm font-medium text-brand-foreground shadow-sm transition hover:brightness-95 disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>

      <p className="text-xs leading-5 text-muted">
        Demo credentials: admin / admin123
      </p>
    </form>
  );
}
