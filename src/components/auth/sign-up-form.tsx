"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUpAction, type AuthActionState } from "@/actions/auth";

const initialState: AuthActionState = {};

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUpAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className="mb-2 block text-xs font-medium text-[#4a3a2b]">Your name</label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          minLength={2}
          maxLength={80}
          className="h-11 w-full rounded-lg border border-[#e2d7c5] bg-white px-3.5 text-sm text-[#30281f] outline-none transition focus:border-[#a06b3b] focus:ring-2 focus:ring-[#a06b3b]/15"
          placeholder="Jordan Reed"
        />
      </div>
      <div>
        <label htmlFor="churchName" className="mb-2 block text-xs font-medium text-[#4a3a2b]">Church name</label>
        <input
          id="churchName"
          name="churchName"
          type="text"
          autoComplete="organization"
          required
          minLength={2}
          maxLength={100}
          className="h-11 w-full rounded-lg border border-[#e2d7c5] bg-white px-3.5 text-sm text-[#30281f] outline-none transition focus:border-[#a06b3b] focus:ring-2 focus:ring-[#a06b3b]/15"
          placeholder="Grace Community Church"
        />
      </div>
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
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={72}
          className="h-11 w-full rounded-lg border border-[#e2d7c5] bg-white px-3.5 text-sm text-[#30281f] outline-none transition focus:border-[#a06b3b] focus:ring-2 focus:ring-[#a06b3b]/15"
          placeholder="At least 12 characters"
        />
      </div>
      <div>
        <label htmlFor="confirmPassword" className="mb-2 block text-xs font-medium text-[#4a3a2b]">Confirm password</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          maxLength={72}
          className="h-11 w-full rounded-lg border border-[#e2d7c5] bg-white px-3.5 text-sm text-[#30281f] outline-none transition focus:border-[#a06b3b] focus:ring-2 focus:ring-[#a06b3b]/15"
          placeholder="Enter your password again"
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
        className="mt-1 flex h-11 w-full items-center justify-center rounded-lg bg-[#4a2e1b] text-sm font-medium text-[#fffaf3] transition hover:bg-[#352013] disabled:cursor-wait disabled:opacity-65"
      >
        {pending ? "Creating your account..." : "Create account"}
      </button>
      <p className="pt-1 text-center text-sm text-[#766b5d]">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-[#8b5a2b] hover:text-[#4a2e1b]">
          Sign in
        </Link>
      </p>
    </form>
  );
}
