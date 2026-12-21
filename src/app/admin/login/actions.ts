
"use server";

import { compare } from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "../../../../lib/prisma";
import { createAdminSession } from "../../../../lib/auth";

export async function loginAdmin(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") ?? "");

  if (!email || !password || password.length > 200) {
    redirect("/admin/login?error=1");
  }

  const admin = await prisma.adminUser.findUnique({
    where: { email },
  });

  if (!admin || !admin.isActive) {
    redirect("/admin/login?error=1");
  }

  const passwordIsValid = await compare(password, admin.passwordHash);

  if (!passwordIsValid) {
    redirect("/admin/login?error=1");
  }

  await createAdminSession({
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
  });

  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });

  redirect("/admin");
}
