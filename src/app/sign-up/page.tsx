import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Create an account | ChurchFlow",
  description: "Create your ChurchFlow account and set up your church website.",
};

/** `?template=<id>` preselects the template chosen on the home page. */
async function SignUpWithTemplate({ searchParams }: { searchParams: PageProps<"/sign-up">["searchParams"] }) {
  const { template } = await searchParams;
  return <SignUpForm templateId={typeof template === "string" ? template : null} />;
}

export default function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  return (
    <AuthLayout
      eyebrow="Start with a welcome"
      title="Make a home for your church."
      description="Create your admin account and a starter church website in just a few steps."
    >
      <Suspense fallback={<SignUpForm />}>
        <SignUpWithTemplate searchParams={searchParams} />
      </Suspense>
    </AuthLayout>
  );
}
