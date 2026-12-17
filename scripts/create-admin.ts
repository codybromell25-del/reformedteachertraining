/**
 * Create the first admin (or any admin) from the terminal.
 *
 *   npm run admin:create -- "Full Name" person@example.com
 *
 * Prints a temporary password once. They change it under Account after
 * signing in. Add --out <file> to write the login to a file instead.
 */
import { writeFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { EMAIL_RE, normaliseEmail } from "../src/lib/options";
import { temporaryPassword } from "../src/lib/passwords";

const args = process.argv.slice(2);
const outAt = args.indexOf("--out");
const outFile = outAt >= 0 ? args[outAt + 1] : null;
const [name, rawEmail] = args.filter((_, i) => outAt < 0 || (i !== outAt && i !== outAt + 1));

async function main() {
  const email = normaliseEmail(rawEmail ?? "");
  if (!name?.trim() || !EMAIL_RE.test(email)) {
    console.error('Usage: npm run admin:create -- "Full Name" person@example.com');
    process.exit(1);
  }
  const prisma = new PrismaClient();
  try {
    if (await prisma.user.findUnique({ where: { email } })) {
      console.error(`${email} already has an account. Nothing changed.`);
      process.exit(1);
    }
    const password = temporaryPassword();
    await prisma.user.create({
      data: { name: name.trim(), email, role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) },
    });
    if (outFile) {
      writeFileSync(outFile, `email=${email}\npassword=${password}\n`, { mode: 0o600 });
      console.log(`Admin created: ${email}. Login written to ${outFile}.`);
    } else {
      console.log(`Admin created: ${email}`);
      console.log(`Temporary password: ${password}`);
      console.log("Sign in at /login and change it under Account.");
    }
  } finally {
    await prisma.$disconnect();
  }
}

main();
