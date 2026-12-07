"use server";

import { CredentialsSignin } from "next-auth";
import { hash } from "bcryptjs";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { createAccountWithChurch, EmailTakenError, SlugUnavailableError } from "@/lib/db/accounts";
import { CHURCH_TEMPLATES } from "@/lib/templates";

export interface AuthActionState {
  error?: string;
}

const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(254)
  .transform((value) => value.toLowerCase());

const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password.").max(72),
});

const passwordSchema = z
  .string()
  .min(12, "Use at least 12 characters.")
  .refine((value) => Buffer.byteLength(value, "utf8") <= 72, {
    message: "Password must be 72 bytes or fewer.",
  });

const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name.").max(80),
    churchName: z.string().trim().min(2, "Enter your church name.").max(100),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

function toChurchSlug(name: string) {
  return name
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

export async function signInAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your email and password." };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof CredentialsSignin) {
      return { error: "We couldn't sign you in with those details." };
    }
    throw error;
  }

  return { error: "Sign-in could not be completed. Please try again." };
}

/** The template picked on the sign-up form, or the first one when none (or an unknown id) was sent. */
function chosenTemplate(value: FormDataEntryValue | null) {
  return CHURCH_TEMPLATES.find((template) => template.id === value) ?? CHURCH_TEMPLATES[0];
}

export async function signUpAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    churchName: formData.get("churchName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the information and try again." };
  }

  const baseSlug = toChurchSlug(parsed.data.churchName);
  if (!baseSlug) {
    return { error: "Choose a church name that can be used in a website address." };
  }

  const passwordHash = await hash(parsed.data.password, 12);

  try {
    await createAccountWithChurch({
      name: parsed.data.name,
      email: parsed.data.email,
      churchName: parsed.data.churchName,
      baseSlug,
      passwordHash,
      template: chosenTemplate(formData.get("templateId")),
    });
  } catch (error) {
    if (error instanceof EmailTakenError) {
      return { error: "An account with that email address already exists. Try signing in instead." };
    }
    if (error instanceof SlugUnavailableError) {
      return { error: "We couldn't reserve a website address for that church name. Please try again." };
    }
    throw error;
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof CredentialsSignin) {
      return { error: "Your account was created. Please sign in to continue." };
    }
    throw error;
  }

  return { error: "Your account was created, but sign-in could not be completed." };
}

export async function signOutAction() {
  await signOut({ redirectTo: "/sign-in" });
}
