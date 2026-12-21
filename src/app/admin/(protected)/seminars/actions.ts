
"use server";

import { prisma } from "../../../../../lib/prisma";
import { getAdminSession } from "../../../../../lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const admin = await getAdminSession();

  if (!admin) {
    redirect("/admin/login");
  }

  return admin;
}

function createSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function createSeminar(formData: FormData) {
  await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();

  if (!title || !description || title.length > 150) {
    redirect("/admin/seminars?error=invalid");
  }

  const baseSlug = createSlug(title);

  if (!baseSlug) {
    redirect("/admin/seminars?error=invalid");
  }

  let slug = baseSlug;
  let counter = 1;

  while (await prisma.seminar.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  await prisma.seminar.create({
    data: {
      title,
      slug,
      category: category || null,
      description,
      imageUrl: imageUrl || null,
    },
  });

  revalidatePath("/admin/seminars");
  revalidatePath("/admin");

  redirect("/admin/seminars?success=created");
}

export async function updateSeminar(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();

  if (!id || !title || !description || title.length > 150) {
    redirect("/admin/seminars?error=invalid");
  }

  const existing = await prisma.seminar.findUnique({
    where: { id },
  });

  if (!existing) {
    redirect("/admin/seminars?error=notfound");
  }

  await prisma.seminar.update({
    where: { id },
    data: {
      title,
      category: category || null,
      description,
      imageUrl: imageUrl || null,
    },
  });

  revalidatePath("/admin/seminars");
  revalidatePath("/");

  redirect("/admin/seminars?success=updated");
}

export async function archiveSeminar(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    redirect("/admin/seminars?error=invalid");
  }

  const seminar = await prisma.seminar.findUnique({
    where: { id },
    include: {
      sessions: {
        where: { isActive: true },
        select: { id: true },
      },
    },
  });

  if (!seminar) {
    redirect("/admin/seminars?error=notfound");
  }

  if (seminar.sessions.length > 0) {
    redirect("/admin/seminars?error=active");
  }

  await prisma.seminar.update({
    where: { id },
    data: { isArchived: true },
  });

  revalidatePath("/admin/seminars");
  revalidatePath("/");

  redirect("/admin/seminars?success=archived");
}

export async function restoreSeminar(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    redirect("/admin/seminars?error=invalid");
  }

  await prisma.seminar.update({
    where: { id },
    data: { isArchived: false },
  });

  revalidatePath("/admin/seminars");

  redirect("/admin/seminars?success=restored");
}
