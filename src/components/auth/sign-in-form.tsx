"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction, type AuthActionState } from "@/actions/auth";

const initialState: AuthActionState = {};

export function SignInForm() {
  const [state, formAction, pending] = useActionState(signInAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block text-xs font-medium text-[#4a3a2b]">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className="h-11 w-full rounded-lg border border-[#e2d7c5] bg-white px-3.5 text-sm text-[#30281f] outline-none transition focus:border-[#a06b3b] focus:ring-2 focus:ring-[#a06b3b]/15"
          placeholder="you@yourchurch.org"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-xs font-medium text-[#4a3a2b]">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={72}
          className="h-11 w-full rounded-lg border border-[#e2d7c5] bg-white px-3.5 text-sm text-[#30281f] outline-none transition focus:border-[#a06b3b] focus:ring-2 focus:ring-[#a06b3b]/15"
          placeholder="Enter your password"
        />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg border border-[#a6382b]/20 bg-[#a6382b]/5 px-3 py-2.5 text-xs text-[#8b3026]">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[#4a2e1b] text-sm font-medium text-[#fffaf3] transition hover:bg-[#352013] disabled:cursor-wait disabled:opacity-65"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
      <p className="pt-1 text-center text-sm text-[#766b5d]">
        New to ChurchFlow?{" "}
        <Link href="/sign-up" className="font-semibold text-[#8b5a2b] hover:text-[#4a2e1b]">
          Create an account
        </Link>
      </p>
    </form>
  );
}
