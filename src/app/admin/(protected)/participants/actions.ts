
"use server";

import { prisma } from "../../../../../lib/prisma";
import { getAdminSession } from "../../../../../lib/auth";
import { sendPaymentApprovedEmail } from "../../../../../lib/email";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const admin = await getAdminSession();

  if (!admin) redirect("/admin/login");

  return admin;
}

function getText(formData: FormData, field: string) {
  return String(formData.get(field) ?? "").trim();
}

export async function updateParticipant(formData: FormData) {
  await requireAdmin();

  const id = getText(formData, "id");
  const fullName = getText(formData, "fullName");
  const phone = getText(formData, "phone").replace(/[\s().-]/g, "");
  const email = getText(formData, "email").toLowerCase();
  const organization = getText(formData, "organization");
  const profession = getText(formData, "profession");
  const notes = getText(formData, "notes");

  if (
    !id ||
    fullName.length < 3 ||
    fullName.length > 150 ||
    phone.length < 8 ||
    phone.length > 25 ||
    email.length > 150 ||
    organization.length > 150 ||
    profession.length > 150 ||
    notes.length > 1000
  ) {
    redirect("/admin/participants?error=invalid");
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect("/admin/participants?error=invalid");
  }

  const existing = await prisma.registration.findUnique({
    where: { id },
    select: { id: true, sessionId: true },
  });

  if (!existing) {
    redirect("/admin/participants?error=notfound");
  }

  const duplicate = await prisma.registration.findFirst({
    where: {
      sessionId: existing.sessionId,
      phone,
      NOT: { id },
    },
    select: { id: true },
  });

  if (duplicate) {
    redirect("/admin/participants?error=duplicate");
  }

  await prisma.registration.update({
    where: { id },
    data: {
      fullName,
      phone,
      email: email || null,
      organization: organization || null,
      profession: profession || null,
      notes: notes || null,
    },
  });

  revalidatePath("/admin/participants");
  redirect("/admin/participants?success=updated");
}

export async function updateParticipantStatus(formData: FormData) {
  await requireAdmin();

  const id = getText(formData, "id");
  const status = getText(formData, "status");

  if (!id || !["CONFIRMED", "PENDING", "CANCELLED"].includes(status)) {
    redirect("/admin/participants?error=invalid");
  }

  const existing = await prisma.registration.findUnique({
    where: { id },
    select: {
      id: true,
      fullName: true,
      email: true,
      code: true,
      seminarTitleSnapshot: true,
      payments: {
        where: { status: "PENDING" },
        orderBy: { submittedAt: "desc" },
        take: 1,
        select: {
          id: true,
          amount: true,
          currency: true,
        },
      },
    },
  });

  if (!existing) {
    redirect("/admin/participants?error=notfound");
  }

  const pendingPayment = existing.payments[0] ?? null;
  const paymentApproved = status === "CONFIRMED" && pendingPayment !== null;

  await prisma.$transaction(async (tx) => {
    await tx.registration.update({
      where: { id },
      data: {
        status: status as "CONFIRMED" | "PENDING" | "CANCELLED",
      },
    });

    if (paymentApproved && pendingPayment) {
      await tx.payment.update({
        where: { id: pendingPayment.id },
        data: {
          status: "APPROVED",
          reviewedAt: new Date(),
        },
      });

      await tx.registration.update({
        where: { id },
        data: {
          paymentStatus: "PAID",
        },
      });
    }
  });

  let emailFailed = false;

  if (paymentApproved && existing.email && pendingPayment) {
    try {
      await sendPaymentApprovedEmail({
        to: existing.email,
        fullName: existing.fullName,
        registrationCode: existing.code,
        seminarTitle: existing.seminarTitleSnapshot,
        amount: Number(pendingPayment.amount).toLocaleString("fr-FR"),
        currency: pendingPayment.currency,
      });
    } catch (error) {
      console.error("Erreur envoi email confirmation paiement:", error);
      emailFailed = true;
    }
  }

  revalidatePath("/admin/participants");
  revalidatePath("/");
  revalidatePath("/inscription/confirmation");

  if (emailFailed) {
    redirect("/admin/participants?success=status&email=failed");
  }

  redirect("/admin/participants?success=status");
}

export async function updateParticipantAttendance(formData: FormData) {
  await requireAdmin();

  const id = getText(formData, "id");
  const attendance = getText(formData, "attendance");

  if (
    !id ||
    !["NOT_MARKED", "PRESENT", "ABSENT"].includes(attendance)
  ) {
    redirect("/admin/participants?error=invalid");
  }

  const existing = await prisma.registration.findUnique({
    where: { id },
    select: { id: true, status: true },
  });

  if (!existing) {
    redirect("/admin/participants?error=notfound");
  }

  if (existing.status === "CANCELLED") {
    redirect("/admin/participants?error=cancelled");
  }

  await prisma.registration.update({
    where: { id },
    data: {
      attendance: attendance as "NOT_MARKED" | "PRESENT" | "ABSENT",
      checkedInAt: attendance === "PRESENT" ? new Date() : null,
    },
  });

  revalidatePath("/admin/participants");
  redirect("/admin/participants?success=attendance");
}

export async function deleteParticipant(formData: FormData) {
  await requireAdmin();

  const id = getText(formData, "id");

  if (!id) {
    redirect("/admin/participants?error=invalid");
  }

  const existing = await prisma.registration.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    redirect("/admin/participants?error=notfound");
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.deleteMany({
      where: { registrationId: id },
    });

    await tx.registration.delete({
      where: { id },
    });
  });

  revalidatePath("/admin/participants");
  revalidatePath("/");
  redirect("/admin/participants?success=deleted");
}
