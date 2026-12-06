import NextAuth, { type NextAuthConfig } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { z } from "zod";
import type { UserRole } from "@/types";

export const authConfig: NextAuthConfig = {
  // Le conteneur local est servi derrière Docker/localhost ; Auth.js doit
  // accepter l’en-tête Host transmis par Next.js dans cet environnement.
  trustHost: true,
  adapter: PrismaAdapter(prisma),
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET })]
      : []),
    CredentialsProvider({
      name: "Mot de passe",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "vous@exemple.com" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const validCredentials = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(128) }).safeParse(credentials);
        if (!validCredentials.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: validCredentials.data.email.trim().toLowerCase() },
        });

        if (!user?.password || user.status !== "ACTIVE") return null;

        const isValid = await bcrypt.compare(validCredentials.data.password, user.password);
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          emailVerified: user.emailVerified,
          authVersion: user.authVersion,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.authVersion = user.authVersion;
      }
      if (token.id) {
        const currentUser = await prisma.user.findUnique({
          where: { id: token.id },
          select: { role: true, status: true, authVersion: true, emailVerified: true },
        });
        if (!currentUser || currentUser.status !== "ACTIVE" || (token.authVersion !== undefined && token.authVersion !== currentUser.authVersion)) {
          token.id = "";
          token.role = "REVOKED" as UserRole;
        } else {
          token.role = currentUser.role;
          token.authVersion = currentUser.authVersion;
          token.emailVerified = currentUser.emailVerified?.toISOString() ?? null;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
        session.user.emailVerified = token.emailVerified ? new Date(token.emailVerified as string) : null;
        session.user.authVersion = token.authVersion as number;
      }
      return session;
    },
    async signIn({ user }) {
      if (user?.id) return Boolean(await prisma.user.findFirst({ where: { id: user.id, status: "ACTIVE" }, select: { id: true } }));
      return true;
    },
  },
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.AUTH_SECRET,
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

export type Session = typeof authConfig.session;
