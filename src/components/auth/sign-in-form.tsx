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
        <label htmlFor="email" className="mb-2 block text-[13px] font-medium text-[#3a2e25]">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className="h-11 w-full rounded-xl border border-[#e8ded1] bg-white px-3.5 text-sm text-[#1f1610] outline-none transition focus:border-[#c97a2e] focus:ring-2 focus:ring-[#c97a2e]/15"
          placeholder="you@yourchurch.org"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-[13px] font-medium text-[#3a2e25]">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={72}
          className="h-11 w-full rounded-xl border border-[#e8ded1] bg-white px-3.5 text-sm text-[#1f1610] outline-none transition focus:border-[#c97a2e] focus:ring-2 focus:ring-[#c97a2e]/15"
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
        className="flex h-12 w-full items-center justify-center rounded-full bg-[#1b120c] text-[15px] font-semibold text-white transition hover:bg-[#2e2018] disabled:cursor-wait disabled:opacity-65"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
      <p className="pt-1 text-center text-sm text-[#6b5f55]">
        New to ChurchFlow?{" "}
        <Link href="/sign-up" className="font-semibold text-[#a1561a] hover:text-[#1b120c]">
          Create an account
        </Link>
      </p>
    </form>
  );
}
