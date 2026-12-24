
import Link from "next/link";
import { prisma } from "../../../../../lib/prisma";
import {
  createSession,
  updateSession,
  activateSession,
  deactivateSession,
} from "./actions";

type SeminarOption = {
  id: string;
  title: string;
};

type SessionItem = {
  id: string;
  seminarId: string;
  title: string | null;
  startsAt: Date;
  endsAt: Date | null;
  location: string;
  address: string | null;
  registrationPrice: { toString(): string };
  price: { toString(): string };
  capacity: number | null;
  registrationDeadline: Date | null;
  registrationOpen: boolean;
  status: string;
  posterUrl: string | null;
  isActive: boolean;
  monCashEnabled: boolean;
  monCashNumber: string | null;
  monCashAccountName: string | null;
  natCashEnabled: boolean;
  natCashNumber: string | null;
  natCashAccountName: string | null;
  bankTransferEnabled: boolean;
  bankName: string | null;
  bankAccountName: string | null;
  bankAccountNumber: string | null;
  bankBranch: string | null;
  bankInstructions: string | null;
  seminar: { title: string };
};

const inputClass =
  "mt-2 w-full rounded-xl border border-[#C6A747]/25 bg-[#0B241A] px-4 py-3 text-sm font-normal text-[#F2EBD8] outline-none transition placeholder:text-[#A9B3A9]/50 focus:border-[#C6A747] focus:ring-2 focus:ring-[#C6A747]/10";

const labelClass = "block text-sm font-medium text-[#D8C477]";

const sectionClass =
  "rounded-2xl border border-[#C6A747]/20 bg-[#10271E] p-5 sm:p-6";

const primaryButton =
  "inline-flex items-center justify-center rounded-xl border border-[#C6A747] bg-[#C6A747] px-5 py-3 text-sm font-bold text-[#061B14] transition hover:bg-[#D8C477]";

const secondaryButton =
  "inline-flex items-center justify-center rounded-xl border border-[#C6A747]/40 px-4 py-2.5 text-sm font-semibold text-[#D8C477] transition hover:bg-[#C6A747] hover:text-[#061B14]";

function dateForInput(date: Date | null) {
  if (!date) return "";

  return new Date(date.getTime() - 5 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 16);
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    DRAFT: "Brouillon",
    OPEN: "Ouverte",
    CLOSED: "Fermée",
    COMPLETED: "Terminée",
    CANCELLED: "Annulée",
  };

  return labels[status] ?? status;
}

function SessionFields({
  seminars,
  session,
}: {
  seminars: SeminarOption[];
  session?: SessionItem;
}) {
  return (
    <>
      <div className="grid gap-5 md:grid-cols-2">
        <label className={labelClass}>
          Séminaire *
          <select
            name="seminarId"
            required
            defaultValue={session?.seminarId ?? ""}
            className={inputClass}
          >
            <option value="" disabled>
              Choisir un séminaire
            </option>
            {seminars.map((seminar) => (
              <option key={seminar.id} value={seminar.id}>
                {seminar.title}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          Titre de la session
          <input
            name="title"
            defaultValue={session?.title ?? ""}
            placeholder="Ex. Session de décembre 2026"
            maxLength={150}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Date et heure de début *
          <input
            type="datetime-local"
            name="startsAt"
            required
            defaultValue={dateForInput(session?.startsAt ?? null)}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Date et heure de fin
          <input
            type="datetime-local"
            name="endsAt"
            defaultValue={dateForInput(session?.endsAt ?? null)}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Lieu *
          <input
            name="location"
            required
            maxLength={150}
            defaultValue={session?.location ?? ""}
            placeholder="Ex. Centre de formation"
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Adresse complète
          <input
            name="address"
            defaultValue={session?.address ?? ""}
            placeholder="Adresse du lieu"
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Prix d'inscription (HTG) *
          <input
            type="number"
            name="registrationPrice"
            min="0"
            step="0.01"
            required
            defaultValue={session?.registrationPrice?.toString() ?? "0"}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Participation (HTG) *
          <input
            type="number"
            name="price"
            min="0"
            step="0.01"
            required
            defaultValue={session?.price.toString() ?? "0"}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Nombre maximum de places
          <input
            type="number"
            name="capacity"
            min="1"
            step="1"
            defaultValue={session?.capacity ?? ""}
            placeholder="Illimité si vide"
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Date limite d'inscription
          <input
            type="datetime-local"
            name="registrationDeadline"
            defaultValue={dateForInput(
              session?.registrationDeadline ?? null
            )}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Statut
          <select
            name="status"
            defaultValue={session?.status ?? "DRAFT"}
            className={inputClass}
          >
            <option value="DRAFT">Brouillon</option>
            <option value="OPEN">Ouverte</option>
            <option value="CLOSED">Fermée</option>
            <option value="COMPLETED">Terminée</option>
            <option value="CANCELLED">Annulée</option>
          </select>
        </label>

        <label className={`${labelClass} md:col-span-2`}>
          URL de l'affiche (facultatif)
          <input
            type="url"
            name="posterUrl"
            defaultValue={session?.posterUrl ?? ""}
            placeholder="https://..."
            className={inputClass}
          />
        </label>
      </div>

      <label className="mt-6 flex cursor-pointer items-center gap-3 rounded-xl border border-[#C6A747]/20 bg-[#0B241A] p-4 text-sm font-medium text-[#F2EBD8]">
        <input
          type="checkbox"
          name="registrationOpen"
          defaultChecked={session?.registrationOpen ?? true}
          className="h-4 w-4 accent-[#C6A747]"
        />
        Autoriser les inscriptions pour cette session
      </label>

      <div className="mt-8 border-t border-[#C6A747]/20 pt-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6A747]">
          Configuration financière
        </p>
        <h4 className="mt-2 font-serif text-xl font-semibold text-[#F2EBD8]">
          Moyens de paiement
        </h4>
        <p className="mt-2 text-sm leading-6 text-[#A9B3A9]">
          Activez les moyens de paiement acceptés pour cette session.
          Les informations renseignées seront affichées aux participants.
        </p>

        <div className="mt-6 space-y-5">
          <div className={sectionClass}>
            <label className="flex cursor-pointer items-center gap-3 font-semibold text-[#F2EBD8]">
              <input
                type="checkbox"
                name="monCashEnabled"
                defaultChecked={session?.monCashEnabled ?? false}
                className="h-4 w-4 accent-[#C6A747]"
              />
              Activer MonCash
            </label>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <label className={labelClass}>
                Numéro MonCash *
                <input
                  name="monCashNumber"
                  defaultValue={session?.monCashNumber ?? ""}
                  maxLength={30}
                  placeholder="Ex. 37XX-XXXX"
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Nom du titulaire *
                <input
                  name="monCashAccountName"
                  defaultValue={session?.monCashAccountName ?? ""}
                  maxLength={150}
                  placeholder="Nom du titulaire du compte"
                  className={inputClass}
                />
              </label>
            </div>
          </div>

          <div className={sectionClass}>
            <label className="flex cursor-pointer items-center gap-3 font-semibold text-[#F2EBD8]">
              <input
                type="checkbox"
                name="natCashEnabled"
                defaultChecked={session?.natCashEnabled ?? false}
                className="h-4 w-4 accent-[#C6A747]"
              />
              Activer NatCash
            </label>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <label className={labelClass}>
                Numéro NatCash *
                <input
                  name="natCashNumber"
                  defaultValue={session?.natCashNumber ?? ""}
                  maxLength={30}
                  placeholder="Numéro NatCash"
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Nom du titulaire *
                <input
                  name="natCashAccountName"
                  defaultValue={session?.natCashAccountName ?? ""}
                  maxLength={150}
                  placeholder="Nom du titulaire du compte"
                  className={inputClass}
                />
              </label>
            </div>
          </div>

          <div className={sectionClass}>
            <label className="flex cursor-pointer items-center gap-3 font-semibold text-[#F2EBD8]">
              <input
                type="checkbox"
                name="bankTransferEnabled"
                defaultChecked={session?.bankTransferEnabled ?? false}
                className="h-4 w-4 accent-[#C6A747]"
              />
              Activer le virement bancaire
            </label>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <label className={labelClass}>
                Nom de la banque *
                <input
                  name="bankName"
                  defaultValue={session?.bankName ?? ""}
                  maxLength={150}
                  placeholder="Nom de la banque"
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Nom du titulaire *
                <input
                  name="bankAccountName"
                  defaultValue={session?.bankAccountName ?? ""}
                  maxLength={150}
                  placeholder="Nom du titulaire du compte"
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Numéro de compte *
                <input
                  name="bankAccountNumber"
                  defaultValue={session?.bankAccountNumber ?? ""}
                  maxLength={100}
                  placeholder="Numéro de compte bancaire"
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Agence (facultatif)
                <input
                  name="bankBranch"
                  defaultValue={session?.bankBranch ?? ""}
                  maxLength={150}
                  placeholder="Nom ou adresse de l'agence"
                  className={inputClass}
                />
              </label>

              <label className={`${labelClass} md:col-span-2`}>
                Instructions de virement (facultatif)
                <textarea
                  name="bankInstructions"
                  defaultValue={session?.bankInstructions ?? ""}
                  maxLength={1000}
                  rows={3}
                  placeholder="Instructions complémentaires pour effectuer le virement"
                  className={inputClass}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default async function SessionsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const params = await searchParams;

  const [seminars, sessions] = await Promise.all([
    prisma.seminar.findMany({
      where: { isArchived: false },
      select: { id: true, title: true },
      orderBy: { title: "asc" },
    }),
    prisma.seminarSession.findMany({
      include: { seminar: { select: { title: true } } },
      orderBy: { startsAt: "desc" },
    }),
  ]);

  const seminarOptions: SeminarOption[] = seminars;
  const sessionItems = sessions as SessionItem[];

  const activeCount = sessions.filter((item) => item.isActive).length;
  const openCount = sessions.filter(
    (item) => item.status === "OPEN"
  ).length;

  const successMessages: Record<string, string> = {
    created: "La session a été créée avec succès.",
    updated: "Les informations de la session ont été mises à jour.",
    activated: "La session est maintenant active sur le site public.",
    deactivated: "La session a été désactivée du site public.",
  };

  const errorMessages: Record<string, string> = {
    invalid:
      "Vérifiez les informations saisies. Certaines valeurs sont invalides ou des informations de paiement sont manquantes.",
    seminar: "Le séminaire sélectionné est introuvable ou archivé.",
    notfound: "Cette session est introuvable.",
    cannotactivate:
      "Seule une session ouverte liée à un séminaire disponible peut être activée.",
  };

  return (
    <main className="min-h-screen bg-[#061B14] px-4 py-8 text-[#F2EBD8] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-9 border-b border-[#C6A747]/20 pb-7">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#C6A747] transition hover:text-[#D8C477]"
          >
            ← Retour au tableau de bord
          </Link>

          <p className="mt-7 text-xs font-bold uppercase tracking-[0.3em] text-[#C6A747]">
            NEXA SEMINARY · ADMINISTRATION
          </p>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-wide text-[#F2EBD8] sm:text-4xl">
            Gestion des sessions
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A9B3A9]">
            Programmez vos sessions et choisissez celle qui sera affichée
            sur le site public.
          </p>
        </div>

        {params.success && successMessages[params.success] && (
          <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-950/50 p-4 text-sm text-emerald-300">
            ✓ {successMessages[params.success]}
          </div>
        )}

        {params.error && errorMessages[params.error] && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-300">
            ! {errorMessages[params.error]}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#C6A747]/20 bg-[#10271E] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A9B3A9]">
              Total des sessions
            </p>
            <p className="mt-3 font-serif text-4xl text-[#F2EBD8]">
              {sessions.length.toString().padStart(2, "0")}
            </p>
            <div className="mt-4 h-px w-12 bg-[#C6A747]" />
          </div>

          <div className="rounded-2xl border border-[#C6A747]/20 bg-[#10271E] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A9B3A9]">
              Sessions ouvertes
            </p>
            <p className="mt-3 font-serif text-4xl text-[#D8C477]">
              {openCount.toString().padStart(2, "0")}
            </p>
            <div className="mt-4 h-px w-12 bg-[#C6A747]" />
          </div>

          <div className="rounded-2xl border border-[#C6A747]/20 bg-[#10271E] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A9B3A9]">
              Session active publique
            </p>
            <p className="mt-3 font-serif text-4xl text-[#D8C477]">
              {activeCount.toString().padStart(2, "0")}
            </p>
            <p className="mt-2 text-xs text-[#A9B3A9]">
              Une seule session peut être active.
            </p>
          </div>
        </div>

        <section className="mt-9 overflow-hidden rounded-2xl border border-[#C6A747]/25 bg-[#10271E]">
          <div className="border-b border-[#C6A747]/20 px-6 py-6 sm:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6A747]">
              Programmation
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F2EBD8]">
              Créer une nouvelle session
            </h2>
            <p className="mt-2 text-sm text-[#A9B3A9]">
              Les champs marqués d'un astérisque sont obligatoires.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {seminars.length === 0 ? (
              <div className="rounded-xl border border-[#C6A747]/20 bg-[#0B241A] p-6">
                <p className="font-semibold text-[#F2EBD8]">
                  Aucun séminaire disponible.
                </p>
                <p className="mt-2 text-sm text-[#A9B3A9]">
                  Créez d'abord un séminaire avant de programmer une session.
                </p>
                <Link
                  href="/admin/seminars"
                  className="mt-4 inline-flex text-sm font-semibold text-[#C6A747] hover:text-[#D8C477]"
                >
                  Aller à la gestion des séminaires →
                </Link>
              </div>
            ) : (
              <form action={createSession}>
                <SessionFields seminars={seminarOptions} />
                <div className="mt-7 border-t border-[#C6A747]/15 pt-6">
                  <button type="submit" className={primaryButton}>
                    + Créer la session
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        <section className="mt-12">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6A747]">
              Calendrier et organisation
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F2EBD8] sm:text-3xl">
              Sessions enregistrées
            </h2>
            <p className="mt-2 text-sm text-[#A9B3A9]">
              Consultez, modifiez et gérez la publication de vos sessions.
            </p>
          </div>

          {sessionItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C6A747]/30 bg-[#10271E] p-10 text-center">
              <h3 className="font-serif text-xl font-semibold text-[#F2EBD8]">
                Aucune session pour le moment.
              </h3>
              <p className="mt-2 text-sm text-[#A9B3A9]">
                Les sessions que vous créerez apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {sessionItems.map((session) => (
                <article
                  key={session.id}
                  className="overflow-hidden rounded-2xl border border-[#C6A747]/20 bg-[#10271E]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C6A747]/15 px-6 py-5 sm:px-7">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#C6A747]">
                        {session.seminar.title}
                      </p>
                      <h3 className="mt-2 font-serif text-xl font-semibold text-[#F2EBD8]">
                        {session.title || session.seminar.title}
                      </h3>
                      <p className="mt-3 text-sm text-[#A9B3A9]">
                        {session.startsAt.toLocaleString("fr-FR", {
                          timeZone: "America/Port-au-Prince",
                          dateStyle: "long",
                          timeStyle: "short",
                        })}
                        {" · "}
                        {session.location}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full border border-[#C6A747]/25 bg-[#0B241A] px-3 py-1.5 text-xs font-semibold text-[#D8C477]">
                        {statusLabel(session.status)}
                      </span>
                      {session.isActive && (
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-950/50 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                          Active publiquement
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-6 sm:p-7">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="rounded-xl border border-[#C6A747]/15 bg-[#0B241A] p-4">
                        <p className="text-xs text-[#A9B3A9]">
                          Prix d'inscription
                        </p>
                        <p className="mt-2 text-lg font-semibold text-[#D8C477]">
                          {Number(session.registrationPrice).toLocaleString(
                            "fr-FR"
                          )}{" "}
                          <span className="text-xs">HTG</span>
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#C6A747]/15 bg-[#0B241A] p-4">
                        <p className="text-xs text-[#A9B3A9]">
                          Participation
                        </p>
                        <p className="mt-2 text-lg font-semibold text-[#D8C477]">
                          {Number(session.price).toLocaleString("fr-FR")}{" "}
                          <span className="text-xs">HTG</span>
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#C6A747]/15 bg-[#0B241A] p-4">
                        <p className="text-xs text-[#A9B3A9]">
                          Nombre de places
                        </p>
                        <p className="mt-2 text-lg font-semibold text-[#F2EBD8]">
                          {session.capacity ?? "Illimité"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#C6A747]/15 bg-[#0B241A] p-4">
                        <p className="text-xs text-[#A9B3A9]">
                          Inscriptions
                        </p>
                        <p className="mt-2 text-lg font-semibold text-[#F2EBD8]">
                          {session.registrationOpen ? "Ouvertes" : "Fermées"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-[#C6A747]/15 bg-[#0B241A] p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#A9B3A9]">
                        Moyens de paiement configurés
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {session.monCashEnabled && (
                          <span className="rounded-lg border border-[#C6A747]/25 bg-[#10271E] px-3 py-2 text-sm font-medium text-[#D8C477]">
                            MonCash
                          </span>
                        )}
                        {session.natCashEnabled && (
                          <span className="rounded-lg border border-[#C6A747]/25 bg-[#10271E] px-3 py-2 text-sm font-medium text-[#D8C477]">
                            NatCash
                          </span>
                        )}
                        {session.bankTransferEnabled && (
                          <span className="rounded-lg border border-[#C6A747]/25 bg-[#10271E] px-3 py-2 text-sm font-medium text-[#D8C477]">
                            Virement bancaire
                          </span>
                        )}
                        {!session.monCashEnabled &&
                          !session.natCashEnabled &&
                          !session.bankTransferEnabled && (
                            <span className="text-sm text-[#A9B3A9]">
                              Aucun moyen de paiement activé.
                            </span>
                          )}
                      </div>
                    </div>

                    <details className="mt-6 overflow-hidden rounded-xl border border-[#C6A747]/20 bg-[#0B241A]">
                      <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-[#D8C477] transition hover:bg-[#19352A]">
                        Modifier cette session et ses moyens de paiement
                      </summary>

                      <div className="border-t border-[#C6A747]/15 p-5 sm:p-6">
                        <form action={updateSession}>
                          <input
                            type="hidden"
                            name="id"
                            value={session.id}
                          />
                          <SessionFields
                            seminars={seminarOptions}
                            session={session}
                          />
                          <div className="mt-7 border-t border-[#C6A747]/15 pt-6">
                            <button
                              type="submit"
                              className={primaryButton}
                            >
                              Enregistrer les modifications
                            </button>
                          </div>
                        </form>
                      </div>
                    </details>

                    <div className="mt-5 flex flex-wrap gap-3">
                      {session.isActive ? (
                        <form action={deactivateSession}>
                          <input
                            type="hidden"
                            name="id"
                            value={session.id}
                          />
                          <button
                            type="submit"
                            className={secondaryButton}
                          >
                            Désactiver du site public
                          </button>
                        </form>
                      ) : (
                        <form action={activateSession}>
                          <input
                            type="hidden"
                            name="id"
                            value={session.id}
                          />
                          <button
                            type="submit"
                            disabled={session.status !== "OPEN"}
                            className="inline-flex items-center justify-center rounded-xl border border-[#C6A747] bg-[#C6A747] px-4 py-2.5 text-sm font-bold text-[#061B14] transition hover:bg-[#D8C477] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/10 disabled:text-[#A9B3A9]"
                          >
                            Activer sur le site public
                          </button>
                        </form>
                      )}
                    </div>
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
