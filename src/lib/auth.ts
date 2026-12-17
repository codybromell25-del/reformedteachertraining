import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";
import { normaliseEmail } from "@/lib/options";

// Compared against when the email is unknown, so a wrong email takes as
// long as a wrong password and the login form can't be used to find
// which addresses have accounts.
const DUMMY_HASH = "$2b$12$7P2xpnUdWK5XCfLsYXHtt.EsMkyIIeHcSi9B2TbDPB4pGGDdwiHue";

/**
 * The key that signs admin sessions. AUTH_SECRET wins when it is set.
 * Otherwise it is derived from the database connection string, which
 * Vercel already keeps secret and only the server can read, so a deploy
 * needs no extra secret pasted in. Anyone who could read that string could
 * already change the database directly, so this gives away nothing.
 * Rotating the database password signs everyone out, which is fine.
 */
function sessionSecret(): string | undefined {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  const base = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!base) return undefined;
  return createHash("sha256").update(`reformed-admin-session:v1:${base}`).digest("base64url");
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: sessionSecret(),
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string" ? normaliseEmail(credentials.email) : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || user.role !== "ADMIN") {
          await bcrypt.compare(password, DUMMY_HASH);
          return null;
        }
        if (!(await bcrypt.compare(password, user.passwordHash))) return null;
        return { id: user.id, name: user.name, email: user.email };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.uid = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user && typeof token.uid === "string") session.user.id = token.uid;
      return session;
    },
  },
});
