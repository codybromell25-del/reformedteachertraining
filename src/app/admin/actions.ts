"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { signOut } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { EMAIL_RE, normaliseEmail } from "@/lib/options";
import { MIN_PASSWORD, temporaryPassword } from "@/lib/passwords";

// Every action re-checks the admin against the database first.

export async function setContacted(id: string, contacted: boolean) {
  await requireAdmin();
  await prisma.waitlistSignup.update({
    where: { id },
    data: { contacted, contactedAt: contacted ? new Date() : null },
  });
  revalidatePath("/admin");
}

export async function deleteSignup(id: string) {
  await requireAdmin();
  await prisma.waitlistSignup.delete({ where: { id } }).catch(() => null);
  revalidatePath("/admin");
}

export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}

export type AddAdminState = { error: string | null; created: { name: string; email: string; password: string } | null };

export async function addAdmin(_prev: AddAdminState, formData: FormData): Promise<AddAdminState> {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  const email = normaliseEmail(String(formData.get("email") ?? ""));
  if (!name || name.length > 120) return { error: "Please add their name.", created: null };
  if (!EMAIL_RE.test(email)) return { error: "Please check the email address.", created: null };
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
    return { error: "Someone with that email already has an account.", created: null };
  }
  const password = temporaryPassword();
  await prisma.user.create({
    data: { name, email, role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) },
  });
  revalidatePath("/admin/team");
  return { error: null, created: { name, email, password } };
}

export async function removeAdmin(id: string) {
  const me = await requireAdmin();
  if (id === me.id) return { error: "You can't remove yourself." };
  const admins = await prisma.user.count({ where: { role: "ADMIN" } });
  if (admins <= 1) return { error: "There has to be at least one admin." };
  await prisma.user.delete({ where: { id } }).catch(() => null);
  revalidatePath("/admin/team");
  return { error: null };
}

export type PasswordState = { error: string | null; ok: boolean };

export async function changePassword(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  const me = await requireAdmin();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const user = await prisma.user.findUnique({ where: { id: me.id }, select: { passwordHash: true } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
    return { error: "Your current password isn't right.", ok: false };
  }
  if (next.length < MIN_PASSWORD) {
    return { error: `Use at least ${MIN_PASSWORD} characters.`, ok: false };
  }
  if (next !== confirm) return { error: "The two new passwords don't match.", ok: false };
  await prisma.user.update({
    where: { id: me.id },
    data: { passwordHash: await bcrypt.hash(next, 12) },
  });
  return { error: null, ok: true };
}
