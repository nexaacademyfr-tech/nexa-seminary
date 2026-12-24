
import Link from "next/link";
import { prisma } from "../../../../../lib/prisma";
import {
  updateParticipant,
  updateParticipantStatus,
  updateParticipantAttendance,
  deleteParticipant,
} from "./actions";

type Props = {
  searchParams: Promise<{
    q?: string;
    sessionId?: string;
    status?: string;
    attendance?: string;
    success?: string;
    error?: string;
  }>;
};

const statusLabels: Record<string, string> = {
  CONFIRMED: "Confirmée",
  PENDING: "En attente",
  CANCELLED: "Annulée",
};

const attendanceLabels: Record<string, string> = {
  NOT_MARKED: "Non marquée",
  PRESENT: "Présent",
  ABSENT: "Absent",
};

const inputClass =
  "mt-2 w-full rounded-xl border border-[#C6A747]/25 bg-[#061B14] px-4 py-3 text-sm text-[#F2EBD8] outline-none transition placeholder:text-[#A9B3A9]/60 focus:border-[#C6A747] focus:ring-1 focus:ring-[#C6A747]/30";

const labelClass = "block text-sm font-medium text-[#D8C477]";

const primaryButton =
  "inline-flex items-center justify-center rounded-xl bg-[#C6A747] px-5 py-3 text-sm font-bold text-[#061B14] transition hover:bg-[#D8C477] disabled:cursor-not-allowed disabled:opacity-40";

const secondaryButton =
  "inline-flex items-center justify-center rounded-xl border border-[#C6A747]/40 px-5 py-3 text-sm font-semibold text-[#D8C477] transition hover:bg-[#C6A747]/10";

function statusStyle(status: string) {
  if (status === "CONFIRMED") {
    return "border border-[#C6A747]/40 bg-[#C6A747]/10 text-[#E4CF83]";
  }

  if (status === "PENDING") {
    return "border border-blue-400/30 bg-blue-400/10 text-blue-200";
  }

  return "border border-red-400/30 bg-red-400/10 text-red-200";
}

function attendanceStyle(attendance: string) {
  if (attendance === "PRESENT") {
    return "border border-[#C6A747]/40 bg-[#C6A747]/10 text-[#E4CF83]";
  }

  if (attendance === "ABSENT") {
    return "border border-red-400/30 bg-red-400/10 text-red-200";
  }

  return "border border-white/10 bg-white/5 text-[#A9B3A9]";
}

export default async function ParticipantsPage({ searchParams }: Props) {
  const params = await searchParams;

  const q = (params.q ?? "").trim().slice(0, 100);
  const sessionId = params.sessionId ?? "";
  const allowedStatuses = ["CONFIRMED", "PENDING", "CANCELLED"];
  const allowedAttendance = ["NOT_MARKED", "PRESENT", "ABSENT"];

  const status = allowedStatuses.includes(params.status ?? "")
    ? params.status!
    : "";

  const attendance = allowedAttendance.includes(params.attendance ?? "")
    ? params.attendance!
    : "";

  const where = {
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" as const } },
            { phone: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { code: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(sessionId ? { sessionId } : {}),
    ...(status
      ? {
          status: status as "CONFIRMED" | "PENDING" | "CANCELLED",
        }
      : {}),
    ...(attendance
      ? {
          attendance: attendance as
            | "NOT_MARKED"
            | "PRESENT"
            | "ABSENT",
        }
      : {}),
  };

  const [participants, sessions, total, confirmed, pending, cancelled] =
    await Promise.all([
      prisma.registration.findMany({
        where,
        include: {
          session: {
            include: {
              seminar: {
                select: { title: true },
              },
            },
          },
        },
        orderBy: { registeredAt: "desc" },
        take: 200,
      }),
      prisma.seminarSession.findMany({
        include: {
          seminar: {
            select: { title: true },
          },
        },
        orderBy: { startsAt: "desc" },
      }),
      prisma.registration.count(),
      prisma.registration.count({ where: { status: "CONFIRMED" } }),
      prisma.registration.count({ where: { status: "PENDING" } }),
      prisma.registration.count({ where: { status: "CANCELLED" } }),
    ]);

  const successMessages: Record<string, string> = {
    updated: "Les informations du participant ont été mises à jour.",
    status: "Le statut de l'inscription a été modifié.",
    attendance: "La présence a été mise à jour.",
    deleted: "L'inscription et ses paiements associés ont été supprimés.",
  };

  const errorMessages: Record<string, string> = {
    invalid: "Veuillez vérifier les informations saisies.",
    notfound: "Cette inscription est introuvable.",
    duplicate: "Ce numéro de téléphone est déjà utilisé pour cette session.",
    cancelled:
      "Une inscription annulée ne peut pas recevoir de statut de présence.",
  };

  const stats = [
    {
      label: "Total inscriptions",
      value: total,
      detail: "Toutes les inscriptions",
      number: "01",
    },
    {
      label: "Confirmées",
      value: confirmed,
      detail: "Inscriptions validées",
      number: "02",
    },
    {
      label: "En attente",
      value: pending,
      detail: "À traiter",
      number: "03",
    },
    {
      label: "Annulées",
      value: cancelled,
      detail: "Inscriptions annulées",
      number: "04",
    },
  ];

  return (
    <main className="min-h-screen bg-[#061B14] text-[#F2EBD8]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[#C6A747]/20 pb-8 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-px w-10 bg-[#C6A747]" />
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#C6A747]">
                Administration · NEXA SEMINARY
              </p>
            </div>

            <h1 className="font-serif text-3xl font-semibold tracking-wide text-[#F2EBD8] sm:text-4xl">
              Participants et inscriptions
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A9B3A9]">
              Gérez les participants, suivez les inscriptions et contrôlez
              les présences aux différentes sessions.
            </p>
          </div>

          <Link
            href="/admin"
            className={secondaryButton}
          >
            ← Tableau de bord
          </Link>
        </div>

        {/* Notifications */}
        {params.success && successMessages[params.success] && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#C6A747]/35 bg-[#C6A747]/10 p-4 text-sm text-[#E4CF83]">
            <span className="text-lg">✓</span>
            <p>{successMessages[params.success]}</p>
          </div>
        )}

        {params.error && errorMessages[params.error] && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">
            <span className="text-lg">!</span>
            <p>{errorMessages[params.error]}</p>
          </div>
        )}

        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <article
              key={item.label}
              className="relative overflow-hidden rounded-2xl border border-[#C6A747]/20 bg-[#10271E] p-5 transition hover:border-[#C6A747]/50"
            >
              <div className="absolute right-4 top-3 font-serif text-4xl text-[#C6A747]/10">
                {item.number}
              </div>

              <p className="text-sm font-medium text-[#A9B3A9]">
                {item.label}
              </p>

              <p className="mt-3 font-serif text-4xl font-semibold text-[#F2EBD8]">
                {item.value.toLocaleString("fr-FR")}
              </p>

              <div className="mt-4 flex items-center gap-2">
                <span className="h-1 w-7 rounded-full bg-[#C6A747]" />
                <p className="text-xs text-[#A9B3A9]">{item.detail}</p>
              </div>
            </article>
          ))}
        </section>

        {/* Filters */}
        <section className="mt-8 rounded-2xl border border-[#C6A747]/20 bg-[#10271E] p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C6A747]/30 bg-[#C6A747]/10 text-lg text-[#C6A747]">
              ⌕
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#F2EBD8]">
                Rechercher et filtrer
              </h2>
              <p className="mt-1 text-xs text-[#A9B3A9]">
                Retrouvez rapidement une inscription.
              </p>
            </div>
          </div>

          <form
            method="GET"
            className="grid gap-5 md:grid-cols-2 xl:grid-cols-4"
          >
            <label className={labelClass}>
              Recherche
              <input
                name="q"
                defaultValue={q}
                placeholder="Nom, téléphone, e-mail ou code"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Session
              <select
                name="sessionId"
                defaultValue={sessionId}
                className={inputClass}
              >
                <option value="">Toutes les sessions</option>
                {sessions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title || item.seminar.title}
                  </option>
                ))}
              </select>
            </label>

            <label className={labelClass}>
              Statut
              <select
                name="status"
                defaultValue={status}
                className={inputClass}
              >
                <option value="">Tous les statuts</option>
                <option value="CONFIRMED">Confirmée</option>
                <option value="PENDING">En attente</option>
                <option value="CANCELLED">Annulée</option>
              </select>
            </label>

            <label className={labelClass}>
              Présence
              <select
                name="attendance"
                defaultValue={attendance}
                className={inputClass}
              >
                <option value="">Toutes</option>
                <option value="NOT_MARKED">Non marquée</option>
                <option value="PRESENT">Présent</option>
                <option value="ABSENT">Absent</option>
              </select>
            </label>

            <div className="flex flex-wrap gap-3 md:col-span-2 xl:col-span-4">
              <button type="submit" className={primaryButton}>
                Appliquer les filtres
              </button>

              <Link
                href="/admin/participants"
                className={secondaryButton}
              >
                Réinitialiser
              </Link>
            </div>
          </form>
        </section>

        {/* Participants list */}
        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6A747]">
                Gestion des inscriptions
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F2EBD8]">
                Liste des participants
              </h2>
            </div>

            <p className="text-sm text-[#A9B3A9]">
              <span className="font-semibold text-[#D8C477]">
                {participants.length}
              </span>{" "}
              résultat(s)
              {participants.length === 200
                ? " — limite de 200 affichés"
                : ""}
            </p>
          </div>

          {participants.length === 0 ? (
            <div className="rounded-2xl border border-[#C6A747]/20 bg-[#10271E] px-6 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A747]/30 bg-[#C6A747]/10 font-serif text-2xl text-[#C6A747]">
                N
              </div>

              <h3 className="mt-5 font-serif text-xl font-semibold text-[#F2EBD8]">
                Aucun participant trouvé
              </h3>

              <p className="mt-2 text-sm text-[#A9B3A9]">
                Les inscriptions reçues apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {participants.map((participant) => (
                <article
                  key={participant.id}
                  className="overflow-hidden rounded-2xl border border-[#C6A747]/20 bg-[#10271E] transition hover:border-[#C6A747]/40"
                >
                  {/* Participant identity */}
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                      <div className="flex gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C6A747]/30 bg-[#C6A747]/10 font-serif text-lg font-semibold text-[#D8C477]">
                          {participant.fullName
                            .trim()
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C6A747]">
                            {participant.code}
                          </p>

                          <h3 className="mt-1 break-words font-serif text-xl font-semibold text-[#F2EBD8]">
                            {participant.fullName}
                          </h3>

                          <p className="mt-2 break-words text-sm text-[#A9B3A9]">
                            {participant.phone}
                            {participant.email
                              ? ` · ${participant.email}`
                              : ""}
                          </p>

                          <p className="mt-3 text-sm font-medium text-[#D8C477]">
                            {participant.session.title ||
                              participant.session.seminar.title}
                          </p>

                          <p className="mt-1 text-xs text-[#A9B3A9]/80">
                            Inscrit le{" "}
                            {participant.registeredAt.toLocaleString(
                              "fr-FR",
                              {
                                timeZone: "America/Port-au-Prince",
                                dateStyle: "medium",
                                timeStyle: "short",
                              }
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 lg:justify-end">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(
                            participant.status
                          )}`}
                        >
                          {statusLabels[participant.status]}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${attendanceStyle(
                            participant.attendance
                          )}`}
                        >
                          {attendanceLabels[participant.attendance]}
                        </span>
                      </div>
                    </div>

                    {/* Additional information */}
                    <div className="mt-6 grid gap-4 border-t border-[#C6A747]/15 pt-5 sm:grid-cols-3">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-[#A9B3A9]">
                          Organisation
                        </p>
                        <p className="mt-1 text-sm font-medium text-[#F2EBD8]">
                          {participant.organization || "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-wider text-[#A9B3A9]">
                          Profession
                        </p>
                        <p className="mt-1 text-sm font-medium text-[#F2EBD8]">
                          {participant.profession || "—"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-wider text-[#A9B3A9]">
                          Prix
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#D8C477]">
                          {Number(participant.priceSnapshot).toLocaleString(
                            "fr-FR"
                          )}{" "}
                          HTG
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Edit participant */}
                  <div className="border-t border-[#C6A747]/15 px-5 py-4 sm:px-6">
                    <details>
                      <summary className="cursor-pointer list-none text-sm font-semibold text-[#D8C477] transition hover:text-[#F2EBD8]">
                        <span className="mr-2">＋</span>
                        Modifier les informations
                      </summary>

                      <form
                        action={updateParticipant}
                        className="mt-5 grid gap-4 md:grid-cols-2"
                      >
                        <input
                          type="hidden"
                          name="id"
                          value={participant.id}
                        />

                        <label className={labelClass}>
                          Nom complet
                          <input
                            name="fullName"
                            required
                            minLength={3}
                            maxLength={150}
                            defaultValue={participant.fullName}
                            className={inputClass}
                          />
                        </label>

                        <label className={labelClass}>
                          Téléphone
                          <input
                            name="phone"
                            required
                            minLength={8}
                            maxLength={25}
                            defaultValue={participant.phone}
                            className={inputClass}
                          />
                        </label>

                        <label className={labelClass}>
                          E-mail
                          <input
                            name="email"
                            type="email"
                            maxLength={150}
                            defaultValue={participant.email ?? ""}
                            className={inputClass}
                          />
                        </label>

                        <label className={labelClass}>
                          Organisation
                          <input
                            name="organization"
                            maxLength={150}
                            defaultValue={participant.organization ?? ""}
                            className={inputClass}
                          />
                        </label>

                        <label className={labelClass}>
                          Profession
                          <input
                            name="profession"
                            maxLength={150}
                            defaultValue={participant.profession ?? ""}
                            className={inputClass}
                          />
                        </label>

                        <label className={`${labelClass} md:col-span-2`}>
                          Notes
                          <textarea
                            name="notes"
                            rows={3}
                            maxLength={1000}
                            defaultValue={participant.notes ?? ""}
                            className={inputClass}
                          />
                        </label>

                        <button
                          type="submit"
                          className={`${primaryButton} md:col-span-2`}
                        >
                          Enregistrer les modifications
                        </button>
                      </form>
                    </details>
                  </div>

                  {/* Status and attendance */}
                  <div className="grid gap-5 border-t border-[#C6A747]/15 bg-[#061B14]/40 p-5 sm:p-6 lg:grid-cols-2">
                    <form
                      action={updateParticipantStatus}
                      className="flex flex-col gap-3 sm:flex-row sm:items-end"
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={participant.id}
                      />

                      <label className={`${labelClass} flex-1`}>
                        Statut de l'inscription
                        <select
                          name="status"
                          defaultValue={participant.status}
                          className={inputClass}
                        >
                          <option value="CONFIRMED">Confirmée</option>
                          <option value="PENDING">En attente</option>
                          <option value="CANCELLED">Annulée</option>
                        </select>
                      </label>

                      <button
                        type="submit"
                        className={secondaryButton}
                      >
                        Modifier
                      </button>
                    </form>

                    <form
                      action={updateParticipantAttendance}
                      className="flex flex-col gap-3 sm:flex-row sm:items-end"
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={participant.id}
                      />

                      <label className={`${labelClass} flex-1`}>
                        Présence
                        <select
                          name="attendance"
                          defaultValue={participant.attendance}
                          disabled={participant.status === "CANCELLED"}
                          className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
                        >
                          <option value="NOT_MARKED">Non marquée</option>
                          <option value="PRESENT">Présent</option>
                          <option value="ABSENT">Absent</option>
                        </select>
                      </label>

                      <button
                        type="submit"
                        disabled={participant.status === "CANCELLED"}
                        className={secondaryButton}
                      >
                        Enregistrer
                      </button>
                    </form>
                  </div>

                  {/* Delete participant */}
                  <div className="border-t border-red-400/15 px-5 py-4 sm:px-6">
                    <details>
                      <summary className="cursor-pointer list-none text-sm font-semibold text-red-300 transition hover:text-red-200">
                        <span className="mr-2">−</span>
                        Supprimer cette inscription
                      </summary>

                      <div className="mt-4 rounded-xl border border-red-400/20 bg-red-400/5 p-4">
                        <p className="text-sm leading-6 text-red-200/90">
                          Attention : cette opération supprimera définitivement
                          l'inscription et les paiements qui lui sont associés.
                          Cette action est irréversible. Utilisez-la uniquement
                          pour supprimer vos inscriptions de test.
                        </p>

                        <form
                          action={deleteParticipant}
                          className="mt-4"
                        >
                          <input
                            type="hidden"
                            name="id"
                            value={participant.id}
                          />

                          <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-xl border border-red-400/30 bg-red-500/15 px-5 py-3 text-sm font-bold text-red-200 transition hover:bg-red-500/25"
                          >
                            Confirmer la suppression définitive
                          </button>
                        </form>
                      </div>
                    </details>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
