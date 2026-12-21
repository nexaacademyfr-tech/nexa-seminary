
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

  return (
    <main className="min-h-screen bg-[#F4F0E5]">
      <header className="border-b border-[#e5dfd0] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-sm font-semibold tracking-widest text-[#BD8055]">
              NEXA ACADEMY
            </p>
            <h1 className="text-xl font-bold text-[#075B48]">
              NEXA SEMINARY
            </h1>
          </div>

          <Link
            href="/admin"
            className="rounded-xl border border-[#075B48] px-4 py-2 text-sm font-semibold text-[#075B48] hover:bg-[#075B48] hover:text-white"
          >
            Tableau de bord
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm font-semibold text-[#BD8055]">
          ADMINISTRATION
        </p>
        <h2 className="mt-2 text-3xl font-bold text-[#263D35]">
          Participants et inscriptions
        </h2>
        <p className="mt-3 text-[#718078]">
          Consultez les inscriptions, recherchez des participants et gérez les présences.
        </p>

        {params.success && successMessages[params.success] && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {successMessages[params.success]}
          </div>
        )}

        {params.error && errorMessages[params.error] && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {errorMessages[params.error]}
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total inscriptions", value: total },
            { label: "Confirmées", value: confirmed },
            { label: "En attente", value: pending },
            { label: "Annulées", value: cancelled },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#e5dfd0] bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-[#718078]">{item.label}</p>
              <p className="mt-2 text-3xl font-bold text-[#075B48]">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <section className="mt-8 rounded-2xl border border-[#e5dfd0] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-[#075B48]">
            Rechercher et filtrer
          </h3>

          <form
            method="GET"
            className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4"
          >
            <label className="text-sm font-semibold text-[#263D35]">
              Recherche
              <input
                name="q"
                defaultValue={q}
                placeholder="Nom, téléphone, e-mail ou code"
                className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-3 py-3 font-normal"
              />
            </label>

            <label className="text-sm font-semibold text-[#263D35]">
              Session
              <select
                name="sessionId"
                defaultValue={sessionId}
                className="mt-2 w-full rounded-xl border border-[#e5dfd0] bg-white px-3 py-3 font-normal"
              >
                <option value="">Toutes les sessions</option>
                {sessions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title || item.seminar.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-semibold text-[#263D35]">
              Statut
              <select
                name="status"
                defaultValue={status}
                className="mt-2 w-full rounded-xl border border-[#e5dfd0] bg-white px-3 py-3 font-normal"
              >
                <option value="">Tous les statuts</option>
                <option value="CONFIRMED">Confirmée</option>
                <option value="PENDING">En attente</option>
                <option value="CANCELLED">Annulée</option>
              </select>
            </label>

            <label className="text-sm font-semibold text-[#263D35]">
              Présence
              <select
                name="attendance"
                defaultValue={attendance}
                className="mt-2 w-full rounded-xl border border-[#e5dfd0] bg-white px-3 py-3 font-normal"
              >
                <option value="">Toutes</option>
                <option value="NOT_MARKED">Non marquée</option>
                <option value="PRESENT">Présent</option>
                <option value="ABSENT">Absent</option>
              </select>
            </label>

            <div className="flex flex-wrap gap-3 md:col-span-2 lg:col-span-4">
              <button className="rounded-xl bg-[#075B48] px-5 py-3 text-sm font-semibold text-white hover:bg-[#064838]">
                Appliquer les filtres
              </button>
              <Link
                href="/admin/participants"
                className="rounded-xl border border-[#e5dfd0] px-5 py-3 text-sm font-semibold text-[#263D35] hover:bg-[#F8F6EF]"
              >
                Réinitialiser
              </Link>
            </div>
          </form>
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-bold text-[#263D35]">
              Liste des participants
            </h3>
            <p className="text-sm text-[#718078]">
              {participants.length} résultat(s)
              {participants.length === 200 ? " — limite de 200 affichés" : ""}
            </p>
          </div>

          {participants.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-[#e5dfd0] bg-white p-8 text-center">
              <p className="font-semibold text-[#263D35]">
                Aucun participant trouvé.
              </p>
              <p className="mt-2 text-sm text-[#718078]">
                Les inscriptions reçues apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {participants.map((participant) => (
                <article
                  key={participant.id}
                  className="rounded-2xl border border-[#e5dfd0] bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#BD8055]">
                        {participant.code}
                      </p>
                      <h4 className="mt-1 text-lg font-bold text-[#075B48]">
                        {participant.fullName}
                      </h4>
                      <p className="mt-1 text-sm text-[#718078]">
                        {participant.phone}
                        {participant.email ? ` · ${participant.email}` : ""}
                      </p>
                      <p className="mt-2 text-sm font-medium text-[#263D35]">
                        {participant.session.title ||
                          participant.session.seminar.title}
                      </p>
                      <p className="mt-1 text-xs text-[#718078]">
                        Inscrit le{" "}
                        {participant.registeredAt.toLocaleString("fr-FR", {
                          timeZone: "America/Port-au-Prince",
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-[#F4F0E5] px-3 py-1 text-xs font-semibold text-[#263D35]">
                        {statusLabels[participant.status]}
                      </span>
                      <span className="rounded-full bg-[#e7f2ed] px-3 py-1 text-xs font-semibold text-[#075B48]">
                        {attendanceLabels[participant.attendance]}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 text-sm text-[#718078] sm:grid-cols-3">
                    <p>
                      <strong className="text-[#263D35]">Organisation :</strong>{" "}
                      {participant.organization || "—"}
                    </p>
                    <p>
                      <strong className="text-[#263D35]">Profession :</strong>{" "}
                      {participant.profession || "—"}
                    </p>
                    <p>
                      <strong className="text-[#263D35]">Prix :</strong>{" "}
                      {Number(participant.priceSnapshot).toLocaleString("fr-FR")} HTG
                    </p>
                  </div>

                  <details className="mt-5 rounded-xl bg-[#F8F6EF] p-4">
                    <summary className="cursor-pointer font-semibold text-[#075B48]">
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

                      <label className="text-sm font-semibold text-[#263D35]">
                        Nom complet
                        <input
                          name="fullName"
                          required
                          minLength={3}
                          maxLength={150}
                          defaultValue={participant.fullName}
                          className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-3 py-3 font-normal"
                        />
                      </label>

                      <label className="text-sm font-semibold text-[#263D35]">
                        Téléphone
                        <input
                          name="phone"
                          required
                          minLength={8}
                          maxLength={25}
                          defaultValue={participant.phone}
                          className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-3 py-3 font-normal"
                        />
                      </label>

                      <label className="text-sm font-semibold text-[#263D35]">
                        E-mail
                        <input
                          name="email"
                          type="email"
                          maxLength={150}
                          defaultValue={participant.email ?? ""}
                          className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-3 py-3 font-normal"
                        />
                      </label>

                      <label className="text-sm font-semibold text-[#263D35]">
                        Organisation
                        <input
                          name="organization"
                          maxLength={150}
                          defaultValue={participant.organization ?? ""}
                          className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-3 py-3 font-normal"
                        />
                      </label>

                      <label className="text-sm font-semibold text-[#263D35]">
                        Profession
                        <input
                          name="profession"
                          maxLength={150}
                          defaultValue={participant.profession ?? ""}
                          className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-3 py-3 font-normal"
                        />
                      </label>

                      <label className="text-sm font-semibold text-[#263D35] md:col-span-2">
                        Notes
                        <textarea
                          name="notes"
                          rows={3}
                          maxLength={1000}
                          defaultValue={participant.notes ?? ""}
                          className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-3 py-3 font-normal"
                        />
                      </label>

                      <button className="rounded-xl bg-[#075B48] px-5 py-3 text-sm font-semibold text-white hover:bg-[#064838] md:col-span-2">
                        Enregistrer les modifications
                      </button>
                    </form>
                  </details>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <form
                      action={updateParticipantStatus}
                      className="flex flex-wrap items-end gap-2"
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={participant.id}
                      />
                      <label className="flex-1 text-xs font-semibold text-[#263D35]">
                        Statut de l'inscription
                        <select
                          name="status"
                          defaultValue={participant.status}
                          className="mt-2 w-full rounded-xl border border-[#e5dfd0] bg-white px-3 py-2 text-sm"
                        >
                          <option value="CONFIRMED">Confirmée</option>
                          <option value="PENDING">En attente</option>
                          <option value="CANCELLED">Annulée</option>
                        </select>
                      </label>
                      <button className="rounded-xl border border-[#075B48] px-4 py-2 text-sm font-semibold text-[#075B48] hover:bg-[#075B48] hover:text-white">
                        Modifier
                      </button>
                    </form>

                    <form
                      action={updateParticipantAttendance}
                      className="flex flex-wrap items-end gap-2"
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={participant.id}
                      />
                      <label className="flex-1 text-xs font-semibold text-[#263D35]">
                        Présence
                        <select
                          name="attendance"
                          defaultValue={participant.attendance}
                          disabled={participant.status === "CANCELLED"}
                          className="mt-2 w-full rounded-xl border border-[#e5dfd0] bg-white px-3 py-2 text-sm disabled:opacity-50"
                        >
                          <option value="NOT_MARKED">Non marquée</option>
                          <option value="PRESENT">Présent</option>
                          <option value="ABSENT">Absent</option>
                        </select>
                      </label>
                      <button
                        disabled={participant.status === "CANCELLED"}
                        className="rounded-xl border border-[#BD8055] px-4 py-2 text-sm font-semibold text-[#BD8055] hover:bg-[#BD8055] hover:text-white disabled:opacity-40"
                      >
                        Enregistrer
                      </button>
                    </form>
                  </div>

                  <details className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
                    <summary className="cursor-pointer font-semibold text-red-700">
                      Supprimer cette inscription
                    </summary>

                    <p className="mt-3 text-sm text-red-700">
                      Attention : cette opération supprimera définitivement
                      l'inscription et les paiements qui lui sont associés.
                      Cette action est irréversible. Utilisez-la uniquement
                      pour supprimer vos inscriptions de test.
                    </p>

                    <form action={deleteParticipant} className="mt-4">
                      <input
                        type="hidden"
                        name="id"
                        value={participant.id}
                      />

                      <button className="rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800">
                        Confirmer la suppression définitive
                      </button>
                    </form>
                  </details>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
