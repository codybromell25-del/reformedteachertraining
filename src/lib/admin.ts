import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * The signed-in admin, re-read from the database on every request.
 * A login token alone is not enough: an admin removed on the Team page
 * loses access straight away, not when their session expires.
 */
export async function getAdmin() {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true },
  });
  return user?.role === "ADMIN" ? user : null;
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/login");
  return admin;
}
