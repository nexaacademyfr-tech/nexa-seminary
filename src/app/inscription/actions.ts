
"use server";

import { randomBytes } from "crypto";
import { prisma } from "../../../lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function normalizePhone(value: string) {
  return value.replace(/[\s().-]/g, "").trim();
}

function generateRegistrationCode() {
  const year = new Date().getFullYear();
  const suffix = randomBytes(4).toString("hex").toUpperCase();

  return `NEXA-${year}-${suffix}`;
}

export async function registerParticipant(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "").trim();

  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const organization = String(formData.get("organization") ?? "").trim();
  const profession = String(formData.get("profession") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const website = String(formData.get("website") ?? "").trim();

  const paymentMethod = String(
    formData.get("paymentMethod") ?? ""
  ).trim();

  const payerName = String(
    formData.get("payerName") ?? ""
  ).trim();

  const payerPhone = normalizePhone(
    String(formData.get("payerPhone") ?? "")
  );

  const transactionReference = String(
    formData.get("transactionReference") ?? ""
  ).trim();

  if (website) {
    redirect("/inscription?error=invalid");
  }

  if (
    !sessionId ||
    fullName.length < 3 ||
    fullName.length > 150 ||
    phone.length < 8 ||
    phone.length > 25 ||
    email.length > 150 ||
    organization.length > 150 ||
    profession.length > 150 ||
    notes.length > 1000
  ) {
    redirect("/inscription?error=invalid");
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect("/inscription?error=invalid");
  }

  if (
    payerName.length > 150 ||
    payerPhone.length > 25 ||
    transactionReference.length > 150
  ) {
    redirect("/inscription?error=invalid");
  }

  const now = new Date();
  let registrationCode = "";

  try {
    const registration = await prisma.$transaction(
      async (tx) => {
        const session = await tx.seminarSession.findFirst({
          where: {
            id: sessionId,
            isActive: true,
            status: "OPEN",
          },
          include: {
            seminar: true,
          },
        });

        if (!session || session.seminar.isArchived) {
          throw new Error("NO_ACTIVE_SESSION");
        }

        if (!session.registrationOpen) {
          throw new Error("REGISTRATION_CLOSED");
        }

        if (
          session.registrationDeadline &&
          session.registrationDeadline < now
        ) {
          throw new Error("DEADLINE_PASSED");
        }

        const existing = await tx.registration.findUnique({
          where: {
            sessionId_phone: {
              sessionId: session.id,
              phone,
            },
          },
        });

        if (existing) {
          throw new Error("PHONE_EXISTS");
        }

        if (session.capacity !== null) {
          const total = await tx.registration.count({
            where: {
              sessionId: session.id,
              status: { not: "CANCELLED" },
            },
          });

          if (total >= session.capacity) {
            throw new Error("SESSION_FULL");
          }
        }

        // Se frè enskripsyon an sèlman ki mande peman.
        const isPaid = Number(session.registrationPrice) > 0;

        let paymentData: {
          method: "MONCASH" | "NATCASH" | "BANK_TRANSFER";
          payerName: string;
          payerPhone: string | null;
          transactionReference: string | null;
        } | null = null;

        if (isPaid) {
          if (
            !["MONCASH", "NATCASH", "BANK_TRANSFER"].includes(
              paymentMethod
            )
          ) {
            throw new Error("INVALID_PAYMENT_METHOD");
          }

          if (payerName.length < 3) {
            throw new Error("INVALID_PAYER_NAME");
          }

          if (
            paymentMethod === "MONCASH" &&
            !session.monCashEnabled
          ) {
            throw new Error("PAYMENT_METHOD_DISABLED");
          }

          if (
            paymentMethod === "NATCASH" &&
            !session.natCashEnabled
          ) {
            throw new Error("PAYMENT_METHOD_DISABLED");
          }

          if (
            paymentMethod === "BANK_TRANSFER" &&
            !session.bankTransferEnabled
          ) {
            throw new Error("PAYMENT_METHOD_DISABLED");
          }

          if (
            (paymentMethod === "MONCASH" ||
              paymentMethod === "NATCASH") &&
            (payerPhone.length < 8 ||
              payerPhone.length > 25 ||
              transactionReference.length < 1)
          ) {
            throw new Error("INVALID_PAYMENT_INFORMATION");
          }

          if (transactionReference.length > 150) {
            throw new Error("INVALID_PAYMENT_INFORMATION");
          }

          paymentData = {
            method: paymentMethod as
              | "MONCASH"
              | "NATCASH"
              | "BANK_TRANSFER",
            payerName,
            payerPhone:
              paymentMethod === "BANK_TRANSFER"
                ? null
                : payerPhone,
            transactionReference:
              transactionReference || null,
          };
        }

        let code = generateRegistrationCode();

        while (
          await tx.registration.findUnique({
            where: { code },
            select: { id: true },
          })
        ) {
          code = generateRegistrationCode();
        }

        const createdRegistration = await tx.registration.create({
          data: {
            code,
            sessionId: session.id,
            fullName,
            phone,
            email: email || null,
            organization: organization || null,
            profession: profession || null,
            notes: notes || null,

            status: isPaid ? "PENDING" : "CONFIRMED",
            paymentStatus: isPaid ? "PENDING" : "PAID",
            attendance: "NOT_MARKED",

            seminarTitleSnapshot:
              session.title || session.seminar.title,
            sessionDateSnapshot: session.startsAt,
            locationSnapshot: session.location,

            // Snapshot sa a konsève pri patisipasyon an.
            priceSnapshot: session.price,
          },
          select: {
            id: true,
            code: true,
          },
        });

        if (paymentData) {
          await tx.payment.create({
            data: {
              registrationId: createdRegistration.id,
              method: paymentData.method,

              // Peman an baze sèlman sou pri enskripsyon an.
              amount: session.registrationPrice,

              currency: "HTG",
              payerName: paymentData.payerName,
              payerPhone: paymentData.payerPhone,
              transactionReference:
                paymentData.transactionReference,
              status: "PENDING",
            },
          });
        }

        return createdRegistration;
      },
      {
        isolationLevel: "Serializable",
      }
    );

    registrationCode = registration.code;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "NO_ACTIVE_SESSION") {
      redirect("/inscription?error=no-session");
    }

    if (message === "REGISTRATION_CLOSED") {
      redirect("/inscription?error=closed");
    }

    if (message === "DEADLINE_PASSED") {
      redirect("/inscription?error=deadline");
    }

    if (message === "PHONE_EXISTS") {
      redirect("/inscription?error=duplicate");
    }

    if (message === "SESSION_FULL") {
      redirect("/inscription?error=full");
    }

    if (
      message === "INVALID_PAYMENT_METHOD" ||
      message === "PAYMENT_METHOD_DISABLED" ||
      message === "INVALID_PAYER_NAME" ||
      message === "INVALID_PAYMENT_INFORMATION"
    ) {
      redirect("/inscription?error=invalid");
    }

    console.error("Erreur lors de l'inscription :", error);
    redirect("/inscription?error=general");
  }

  revalidatePath("/admin/participants");
  revalidatePath("/admin");
  revalidatePath("/");

  redirect(
    `/inscription/confirmation?code=${encodeURIComponent(
      registrationCode
    )}`
  );
}
