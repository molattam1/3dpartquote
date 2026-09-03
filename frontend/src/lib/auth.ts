import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { prisma } from "./prisma";
import { sendAdminNewUserNotification } from "./email";
import { getRequestInsights, type RequestInsights } from "./request-insights";
import type { Adapter } from "next-auth/adapters";

function providerLabel(provider: string): string {
  if (provider === "github") return "GitHub";
  if (provider === "google") return "Google";
  return provider.charAt(0).toUpperCase() + provider.slice(1);
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as Adapter,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password required");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.password) {
          throw new Error("Invalid email or password");
        }

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password,
        );

        if (!isValid) {
          throw new Error("Invalid email or password");
        }

        // Check if email is verified for credentials users
        if (!user.emailVerified) {
          throw new Error("Please verify your email before signing in");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          emailVerified: user.emailVerified,
          hasPassword: !!user.password,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        // For credentials login, these come from authorize
        if ("emailVerified" in user) {
          token.emailVerified = user.emailVerified;
        }
        if ("hasPassword" in user) {
          token.hasPassword = Boolean(user.hasPassword);
        }
        // Fetch role on initial sign-in
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { role: true },
        });
        if (dbUser) token.role = dbUser.role;
      }

      // For OAuth users, fetch from database on first sign-in
      if (account && account.provider !== "credentials") {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { emailVerified: true, password: true, role: true },
        });
        if (dbUser) {
          token.emailVerified = dbUser.emailVerified;
          token.hasPassword = !!dbUser.password;
          token.role = dbUser.role;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        if (token.role) session.user.role = token.role as string;
      }
      return session;
    },
  },
  events: {
    async signIn({ user, account, isNewUser }) {
      if (!isNewUser || !account || account.provider === "credentials") return;
      if (!user.id || !user.email) return;

      let insights: RequestInsights | undefined;
      try {
        const h = await headers();
        insights = getRequestInsights(h);
      } catch {
        // headers() may be unavailable in some contexts; proceed without insights
      }

      try {
        const totalUsers = await prisma.user.count();
        await sendAdminNewUserNotification({
          userId: user.id,
          customerName: user.name || "User",
          customerEmail: user.email,
          signupMethod: providerLabel(account.provider),
          emailVerified: true,
          createdAt: new Date(),
          totalUsers,
          image: user.image,
          insights,
        });
      } catch (err) {
        console.error("Failed to send admin new-user notification (OAuth):", err);
      }
    },
  },
};
