import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Create an account | ChurchFlow",
  description: "Create your ChurchFlow account and set up your church website.",
};

export default function SignUpPage() {
  return (
    <AuthLayout
      eyebrow="Start with a welcome"
      title="Make a home for your church."
      description="Create your admin account and a starter church website in just a few steps."
    >
      <SignUpForm />
    </AuthLayout>
  );
}
