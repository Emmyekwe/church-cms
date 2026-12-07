import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";
import { findUserByEmail } from "@/lib/db/accounts";
import { USER_ROLES } from "@/types/roles";

const credentialsSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z
    .string()
    .min(1)
    .refine((value) => Buffer.byteLength(value, "utf8") <= 72),
});

const userRoleSchema = z.enum(USER_ROLES);

export const { auth, handlers, signIn, signOut } = NextAuth({
  pages: {
    signIn: "/sign-in",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await findUserByEmail(parsed.data.email);

        if (!user?.passwordHash) return null;

        const passwordMatches = await compare(parsed.data.password, user.passwordHash);
        if (!passwordMatches) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = userRoleSchema.parse(user.role);
      }
      return token;
    },
    session({ session, token }) {
      // A token without a valid role (e.g. issued before roles existed) leaves `user.id` unset,
      // so protected routes treat it as signed out instead of throwing on every request.
      const role = userRoleSchema.safeParse(token.role);
      if (session.user && token.sub && role.success) {
        session.user.id = token.sub;
        session.user.role = role.data;
      }
      return session;
    },
  },
});
