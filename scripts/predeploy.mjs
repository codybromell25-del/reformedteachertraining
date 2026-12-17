/**
 * Runs during every Vercel build, before the site itself is built.
 *
 * 1. Applies any new database migrations (prisma migrate deploy).
 * 2. Creates the first admin login from INITIAL_ADMIN_EMAIL and
 *    INITIAL_ADMIN_PASSWORD (and optional INITIAL_ADMIN_NAME), if both are
 *    set and that email has no account yet. It never changes an existing
 *    account, so leaving the settings in place is harmless, but remove the
 *    password from Vercel once you've signed in.
 *
 * With no database configured it does nothing, so a build still succeeds.
 */
import { spawnSync } from "node:child_process";

const log = (m) => console.log(`[predeploy] ${m}`);
const env = { ...process.env };

if (!env.DATABASE_URL) {
  log("No DATABASE_URL set, so database setup is skipped.");
  process.exit(0);
}
// Migrations need a direct connection; fall back to the main one if Neon's isn't set.
if (!env.DATABASE_URL_UNPOOLED) env.DATABASE_URL_UNPOOLED = env.DATABASE_URL;

const migrate = spawnSync("npx", ["prisma", "migrate", "deploy"], { stdio: "inherit", env });
if (migrate.status !== 0) {
  console.error("[predeploy] Database migrations failed. See the lines above.");
  process.exit(migrate.status ?? 1);
}

const email = (env.INITIAL_ADMIN_EMAIL ?? "").normalize("NFKC").trim().toLowerCase();
const password = env.INITIAL_ADMIN_PASSWORD ?? "";
if (!email && !password) process.exit(0);

if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
  log("INITIAL_ADMIN_EMAIL isn't a valid email address, so no admin was created.");
  process.exit(0);
}
if (password.length < 10) {
  log("INITIAL_ADMIN_PASSWORD needs at least 10 characters, so no admin was created.");
  process.exit(0);
}

const { default: bcrypt } = await import("bcryptjs");
const { PrismaClient } = await import("@prisma/client");
const prisma = new PrismaClient({ datasources: { db: { url: env.DATABASE_URL } } });
try {
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    log("The first admin login already exists and was left unchanged. You can delete INITIAL_ADMIN_PASSWORD in Vercel.");
  } else {
    const name = (env.INITIAL_ADMIN_NAME ?? "").trim() || email.split("@")[0];
    await prisma.user.create({
      data: { name, email, role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) },
    });
    log("Created the first admin login. Delete INITIAL_ADMIN_PASSWORD in Vercel now.");
  }
} finally {
  await prisma.$disconnect();
}
