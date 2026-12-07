import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in | ChurchFlow",
  description: "Sign in to manage your church website with ChurchFlow.",
};

export default function SignInPage() {
  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to ChurchFlow"
      description="Pick up where your community left off."
    >
      <SignInForm />
    </AuthLayout>
  );
}
