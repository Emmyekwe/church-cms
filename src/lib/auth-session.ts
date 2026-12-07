import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";

export async function requireAuthenticatedUser() {
  // Auth.js uses random values before it reads cookies; wait for the request so prerendering doesn't trip on them.
  await connection();
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");
  return session.user;
}
