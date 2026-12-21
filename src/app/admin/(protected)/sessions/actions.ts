
"use server";

import { prisma } from "../../../../../lib/prisma";
import { getAdminSession } from "../../../../../lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const admin = await getAdminSession();

  if (!admin) redirect("/admin/login");

  return admin;
}

function parseHaitiDate(value: FormDataEntryValue | null) {
  const raw = String(value ?? "").trim();

  if (!raw) return null;

  // Lè lokal Ayiti (UTC-5).
  const date = new Date(`${raw}:00-05:00`);

  return Number.isNaN(date.getTime()) ? null : date;
}

function getSessionData(formData: FormData) {
  const seminarId = String(formData.get("seminarId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const startsAt = parseHaitiDate(formData.get("startsAt"));
  const endsAt = parseHaitiDate(formData.get("endsAt"));
  const registrationDeadline = parseHaitiDate(
    formData.get("registrationDeadline")
  );

  const location = String(formData.get("location") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const price = Number(formData.get("price") ?? 0);
  const capacityRaw = String(formData.get("capacity") ?? "").trim();
  const capacity = capacityRaw ? Number(capacityRaw) : null;
  const posterUrl = String(formData.get("posterUrl") ?? "").trim();
  const status = String(formData.get("status") ?? "DRAFT");
  const registrationOpen = formData.get("registrationOpen") === "on";

  // MonCash
  const monCashEnabled = formData.get("monCashEnabled") === "on";
  const monCashNumber = String(
    formData.get("monCashNumber") ?? ""
  ).trim();
  const monCashAccountName = String(
    formData.get("monCashAccountName") ?? ""
  ).trim();

  // NatCash
  const natCashEnabled = formData.get("natCashEnabled") === "on";
  const natCashNumber = String(
    formData.get("natCashNumber") ?? ""
  ).trim();
  const natCashAccountName = String(
    formData.get("natCashAccountName") ?? ""
  ).trim();

  // Virement bancaire
  const bankTransferEnabled =
    formData.get("bankTransferEnabled") === "on";
  const bankName = String(formData.get("bankName") ?? "").trim();
  const bankAccountName = String(
    formData.get("bankAccountName") ?? ""
  ).trim();
  const bankAccountNumber = String(
    formData.get("bankAccountNumber") ?? ""
  ).trim();
  const bankBranch = String(formData.get("bankBranch") ?? "").trim();
  const bankInstructions = String(
    formData.get("bankInstructions") ?? ""
  ).trim();

  if (
    !seminarId ||
    !startsAt ||
    !location ||
    location.length > 150 ||
    address.length > 250 ||
    title.length > 150 ||
    !Number.isFinite(price) ||
    price < 0 ||
    (capacity !== null &&
      (!Number.isInteger(capacity) || capacity < 1)) ||
    (endsAt && endsAt <= startsAt) ||
    (registrationDeadline && registrationDeadline > startsAt) ||
    !["DRAFT", "OPEN", "CLOSED", "COMPLETED", "CANCELLED"].includes(status)
  ) {
    return null;
  }

  if (posterUrl) {
    try {
      const url = new URL(posterUrl);
      if (!["http:", "https:"].includes(url.protocol)) return null;
    } catch {
      return null;
    }
  }

  // Verifikasyon enfòmasyon MonCash si li aktive.
  if (
    monCashEnabled &&
    (!monCashNumber ||
      !monCashAccountName ||
      monCashNumber.length > 30 ||
      monCashAccountName.length > 150)
  ) {
    return null;
  }

  // Verifikasyon enfòmasyon NatCash si li aktive.
  if (
    natCashEnabled &&
    (!natCashNumber ||
      !natCashAccountName ||
      natCashNumber.length > 30 ||
      natCashAccountName.length > 150)
  ) {
    return null;
  }

  // Verifikasyon enfòmasyon bankè si virement aktive.
  if (
    bankTransferEnabled &&
    (!bankName ||
      !bankAccountName ||
      !bankAccountNumber ||
      bankName.length > 150 ||
      bankAccountName.length > 150 ||
      bankAccountNumber.length > 100 ||
      bankBranch.length > 150 ||
      bankInstructions.length > 1000)
  ) {
    return null;
  }

  return {
    seminarId,
    title: title || null,
    startsAt,
    endsAt,
    registrationDeadline,
    location,
    address: address || null,
    price,
    capacity,
    posterUrl: posterUrl || null,
    status: status as
      | "DRAFT"
      | "OPEN"
      | "CLOSED"
      | "COMPLETED"
      | "CANCELLED",
    registrationOpen,

    monCashEnabled,
    monCashNumber: monCashEnabled ? monCashNumber : null,
    monCashAccountName: monCashEnabled
      ? monCashAccountName
      : null,

    natCashEnabled,
    natCashNumber: natCashEnabled ? natCashNumber : null,
    natCashAccountName: natCashEnabled
      ? natCashAccountName
      : null,

    bankTransferEnabled,
    bankName: bankTransferEnabled ? bankName : null,
    bankAccountName: bankTransferEnabled
      ? bankAccountName
      : null,
    bankAccountNumber: bankTransferEnabled
      ? bankAccountNumber
      : null,
    bankBranch: bankTransferEnabled ? bankBranch || null : null,
    bankInstructions: bankTransferEnabled
      ? bankInstructions || null
      : null,
  };
}

function refreshPages() {
  revalidatePath("/admin");
  revalidatePath("/admin/sessions");
  revalidatePath("/");
  revalidatePath("/inscription");
}

export async function createSession(formData: FormData) {
  await requireAdmin();

  const data = getSessionData(formData);

  if (!data) redirect("/admin/sessions?error=invalid");

  const seminar = await prisma.seminar.findUnique({
    where: { id: data.seminarId },
  });

  if (!seminar || seminar.isArchived) {
    redirect("/admin/sessions?error=seminar");
  }

  await prisma.seminarSession.create({
    data,
  });

  refreshPages();
  redirect("/admin/sessions?success=created");
}

export async function updateSession(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const data = getSessionData(formData);

  if (!id || !data) {
    redirect("/admin/sessions?error=invalid");
  }

  const [existing, seminar] = await Promise.all([
    prisma.seminarSession.findUnique({ where: { id } }),
    prisma.seminar.findUnique({ where: { id: data.seminarId } }),
  ]);

  if (!existing) redirect("/admin/sessions?error=notfound");

  if (!seminar || seminar.isArchived) {
    redirect("/admin/sessions?error=seminar");
  }

  await prisma.seminarSession.update({
    where: { id },
    data: {
      ...data,
      isActive: data.status === "OPEN" ? existing.isActive : false,
    },
  });

  refreshPages();
  redirect("/admin/sessions?success=updated");
}

export async function activateSession(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) redirect("/admin/sessions?error=invalid");

  const session = await prisma.seminarSession.findUnique({
    where: { id },
    include: { seminar: true },
  });

  if (!session) redirect("/admin/sessions?error=notfound");

  if (session.seminar.isArchived || session.status !== "OPEN") {
    redirect("/admin/sessions?error=cannotactivate");
  }

  await prisma.$transaction(
    async (tx) => {
      // Dezaktive ansyen sesyon anvan nou aktive nouvo a.
      await tx.seminarSession.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      });

      await tx.seminarSession.update({
        where: { id },
        data: { isActive: true },
      });
    },
    { isolationLevel: "Serializable" }
  );

  refreshPages();
  redirect("/admin/sessions?success=activated");
}

export async function deactivateSession(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) redirect("/admin/sessions?error=invalid");

  await prisma.seminarSession.update({
    where: { id },
    data: { isActive: false },
  });

  refreshPages();
  redirect("/admin/sessions?success=deactivated");
}
