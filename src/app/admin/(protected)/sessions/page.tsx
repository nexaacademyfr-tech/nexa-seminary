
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
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm font-semibold text-[#263D35]">
          Séminaire *
          <select
            name="seminarId"
            required
            defaultValue={session?.seminarId ?? ""}
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] bg-white px-4 py-3 font-normal"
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

        <label className="text-sm font-semibold text-[#263D35]">
          Titre de la session
          <input
            name="title"
            defaultValue={session?.title ?? ""}
            placeholder="Ex. Session de décembre 2026"
            maxLength={150}
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
          />
        </label>

        <label className="text-sm font-semibold text-[#263D35]">
          Date et heure de début *
          <input
            type="datetime-local"
            name="startsAt"
            required
            defaultValue={dateForInput(session?.startsAt ?? null)}
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
          />
        </label>

        <label className="text-sm font-semibold text-[#263D35]">
          Date et heure de fin
          <input
            type="datetime-local"
            name="endsAt"
            defaultValue={dateForInput(session?.endsAt ?? null)}
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
          />
        </label>

        <label className="text-sm font-semibold text-[#263D35]">
          Lieu *
          <input
            name="location"
            required
            maxLength={150}
            defaultValue={session?.location ?? ""}
            placeholder="Ex. Centre de formation"
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
          />
        </label>

        <label className="text-sm font-semibold text-[#263D35]">
          Adresse complète
          <input
            name="address"
            defaultValue={session?.address ?? ""}
            placeholder="Adresse du lieu"
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
          />
        </label>

        <label className="text-sm font-semibold text-[#263D35]">
          Prix d'inscription (HTG) *
          <input
            type="number"
            name="registrationPrice"
            min="0"
            step="0.01"
            required
            defaultValue={session?.registrationPrice?.toString() ?? "0"}
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
          />
        </label>

        <label className="text-sm font-semibold text-[#263D35]">
          Participation (HTG) *
          <input
            type="number"
            name="price"
            min="0"
            step="0.01"
            required
            defaultValue={session?.price?.toString() ?? "0"}
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
          />
        </label>

        <label className="text-sm font-semibold text-[#263D35]">
          Nombre maximum de places
          <input
            type="number"
            name="capacity"
            min="1"
            step="1"
            defaultValue={session?.capacity ?? ""}
            placeholder="Illimité si vide"
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
          />
        </label>

        <label className="text-sm font-semibold text-[#263D35]">
          Date limite d'inscription
          <input
            type="datetime-local"
            name="registrationDeadline"
            defaultValue={dateForInput(
              session?.registrationDeadline ?? null
            )}
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
          />
        </label>

        <label className="text-sm font-semibold text-[#263D35]">
          Statut
          <select
            name="status"
            defaultValue={session?.status ?? "DRAFT"}
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] bg-white px-4 py-3 font-normal"
          >
            <option value="DRAFT">Brouillon</option>
            <option value="OPEN">Ouverte</option>
            <option value="CLOSED">Fermée</option>
            <option value="COMPLETED">Terminée</option>
            <option value="CANCELLED">Annulée</option>
          </select>
        </label>

        <label className="text-sm font-semibold text-[#263D35] md:col-span-2">
          URL de l'affiche (facultatif)
          <input
            type="url"
            name="posterUrl"
            defaultValue={session?.posterUrl ?? ""}
            placeholder="https://..."
            className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
          />
        </label>
      </div>

      <label className="mt-5 flex items-center gap-3 text-sm font-medium text-[#263D35]">
        <input
          type="checkbox"
          name="registrationOpen"
          defaultChecked={session?.registrationOpen ?? true}
          className="h-4 w-4 accent-[#075B48]"
        />
        Autoriser les inscriptions pour cette session
      </label>

      <div className="mt-8 border-t border-[#e5dfd0] pt-6">
        <h4 className="text-lg font-bold text-[#075B48]">
          Moyens de paiement
        </h4>
        <p className="mt-2 text-sm text-[#718078]">
          Activez les moyens de paiement acceptés pour cette session.
          Les informations renseignées seront affichées aux participants.
        </p>

        <div className="mt-5 space-y-5">
          <div className="rounded-xl border border-[#e5dfd0] p-5">
            <label className="flex items-center gap-3 font-semibold text-[#263D35]">
              <input
                type="checkbox"
                name="monCashEnabled"
                defaultChecked={session?.monCashEnabled ?? false}
                className="h-4 w-4 accent-[#075B48]"
              />
              Activer MonCash
            </label>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold text-[#263D35]">
                Numéro MonCash *
                <input
                  name="monCashNumber"
                  defaultValue={session?.monCashNumber ?? ""}
                  maxLength={30}
                  placeholder="Ex. 37XX-XXXX"
                  className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
                />
              </label>

              <label className="text-sm font-semibold text-[#263D35]">
                Nom du titulaire *
                <input
                  name="monCashAccountName"
                  defaultValue={session?.monCashAccountName ?? ""}
                  maxLength={150}
                  placeholder="Nom du titulaire du compte"
                  className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-[#e5dfd0] p-5">
            <label className="flex items-center gap-3 font-semibold text-[#263D35]">
              <input
                type="checkbox"
                name="natCashEnabled"
                defaultChecked={session?.natCashEnabled ?? false}
                className="h-4 w-4 accent-[#075B48]"
              />
              Activer NatCash
            </label>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold text-[#263D35]">
                Numéro NatCash *
                <input
                  name="natCashNumber"
                  defaultValue={session?.natCashNumber ?? ""}
                  maxLength={30}
                  placeholder="Numéro NatCash"
                  className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
                />
              </label>

              <label className="text-sm font-semibold text-[#263D35]">
                Nom du titulaire *
                <input
                  name="natCashAccountName"
                  defaultValue={session?.natCashAccountName ?? ""}
                  maxLength={150}
                  placeholder="Nom du titulaire du compte"
                  className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-[#e5dfd0] p-5">
            <label className="flex items-center gap-3 font-semibold text-[#263D35]">
              <input
                type="checkbox"
                name="bankTransferEnabled"
                defaultChecked={session?.bankTransferEnabled ?? false}
                className="h-4 w-4 accent-[#075B48]"
              />
              Activer le virement bancaire
            </label>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold text-[#263D35]">
                Nom de la banque *
                <input
                  name="bankName"
                  defaultValue={session?.bankName ?? ""}
                  maxLength={150}
                  placeholder="Nom de la banque"
                  className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
                />
              </label>

              <label className="text-sm font-semibold text-[#263D35]">
                Nom du titulaire *
                <input
                  name="bankAccountName"
                  defaultValue={session?.bankAccountName ?? ""}
                  maxLength={150}
                  placeholder="Nom du titulaire du compte"
                  className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
                />
              </label>

              <label className="text-sm font-semibold text-[#263D35]">
                Numéro de compte *
                <input
                  name="bankAccountNumber"
                  defaultValue={session?.bankAccountNumber ?? ""}
                  maxLength={100}
                  placeholder="Numéro de compte bancaire"
                  className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
                />
              </label>

              <label className="text-sm font-semibold text-[#263D35]">
                Agence (facultatif)
                <input
                  name="bankBranch"
                  defaultValue={session?.bankBranch ?? ""}
                  maxLength={150}
                  placeholder="Nom ou adresse de l'agence"
                  className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
                />
              </label>

              <label className="text-sm font-semibold text-[#263D35] md:col-span-2">
                Instructions de virement (facultatif)
                <textarea
                  name="bankInstructions"
                  defaultValue={session?.bankInstructions ?? ""}
                  maxLength={1000}
                  rows={3}
                  placeholder="Instructions complémentaires pour effectuer le virement"
                  className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal"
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
            Retour au tableau de bord
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm font-semibold text-[#BD8055]">
          ADMINISTRATION
        </p>
        <h2 className="mt-2 text-3xl font-bold text-[#263D35]">
          Gestion des sessions
        </h2>
        <p className="mt-3 text-[#718078]">
          Programmez vos sessions et choisissez celle qui sera affichée
          sur le site public.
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

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-[#718078]">Total des sessions</p>
            <p className="mt-2 text-3xl font-bold text-[#075B48]">
              {sessions.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-[#718078]">Sessions ouvertes</p>
            <p className="mt-2 text-3xl font-bold text-[#075B48]">
              {openCount}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-[#718078]">
              Session active publique
            </p>
            <p className="mt-2 text-3xl font-bold text-[#BD8055]">
              {activeCount}
            </p>
            <p className="mt-1 text-xs text-[#718078]">
              Une seule session peut être active.
            </p>
          </div>
        </div>

        <section className="mt-10 rounded-2xl border border-[#e5dfd0] bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-[#075B48]">
            Créer une nouvelle session
          </h3>
          <p className="mt-2 text-sm text-[#718078]">
            Les champs marqués d'un astérisque sont obligatoires.
          </p>

          {seminars.length === 0 ? (
            <div className="mt-6 rounded-xl bg-[#F8F6EF] p-5">
              <p className="font-semibold text-[#263D35]">
                Aucun séminaire disponible.
              </p>
              <p className="mt-2 text-sm text-[#718078]">
                Créez d'abord un séminaire avant de programmer une session.
              </p>
              <Link
                href="/admin/seminars"
                className="mt-4 inline-flex font-semibold text-[#BD8055] hover:text-[#075B48]"
              >
                Aller à la gestion des séminaires →
              </Link>
            </div>
          ) : (
            <form action={createSession} className="mt-6">
              <SessionFields seminars={seminarOptions} />
              <button className="mt-6 rounded-xl bg-[#075B48] px-6 py-3 font-semibold text-white hover:bg-[#064838]">
                Créer la session
              </button>
            </form>
          )}
        </section>

        <section className="mt-10">
          <h3 className="text-xl font-bold text-[#263D35]">
            Sessions enregistrées
          </h3>

          {sessionItems.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-[#e5dfd0] bg-white p-8 text-center">
              <p className="font-semibold text-[#263D35]">
                Aucune session pour le moment.
              </p>
              <p className="mt-2 text-sm text-[#718078]">
                Les sessions que vous créerez apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-6">
              {sessionItems.map((session) => (
                <article
                  key={session.id}
                  className="rounded-2xl border border-[#e5dfd0] bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#BD8055]">
                        {session.seminar.title}
                      </p>
                      <h4 className="mt-1 text-lg font-bold text-[#075B48]">
                        {session.title || session.seminar.title}
                      </h4>
                      <p className="mt-2 text-sm text-[#718078]">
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
                      <span className="rounded-full bg-[#F4F0E5] px-3 py-1 text-xs font-semibold text-[#263D35]">
                        {statusLabel(session.status)}
                      </span>
                      {session.isActive && (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                          Active publiquement
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 text-sm text-[#718078] sm:grid-cols-3">
                    <p>
                      <strong className="text-[#263D35]">
                        Inscription :
                      </strong>{" "}
                      {Number(session.registrationPrice).toLocaleString(
                        "fr-FR"
                      )}{" "}
                      HTG
                    </p>
                    <p>
                      <strong className="text-[#263D35]">
                        Participation :
                      </strong>{" "}
                      {Number(session.price).toLocaleString("fr-FR")} HTG
                    </p>
                    <p>
                      <strong className="text-[#263D35]">Places :</strong>{" "}
                      {session.capacity ?? "Illimité"}
                    </p>
                    <p>
                      <strong className="text-[#263D35]">Inscriptions :</strong>{" "}
                      {session.registrationOpen ? "Ouvertes" : "Fermées"}
                    </p>
                  </div>

                  <div className="mt-5 rounded-xl border border-[#e5dfd0] p-4">
                    <p className="font-semibold text-[#263D35]">
                      Moyens de paiement configurés
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2 text-sm">
                      {session.monCashEnabled && (
                        <span className="rounded-lg bg-[#F4F0E5] px-3 py-2 text-[#075B48]">
                          MonCash
                        </span>
                      )}
                      {session.natCashEnabled && (
                        <span className="rounded-lg bg-[#F4F0E5] px-3 py-2 text-[#075B48]">
                          NatCash
                        </span>
                      )}
                      {session.bankTransferEnabled && (
                        <span className="rounded-lg bg-[#F4F0E5] px-3 py-2 text-[#075B48]">
                          Virement bancaire
                        </span>
                      )}
                      {!session.monCashEnabled &&
                        !session.natCashEnabled &&
                        !session.bankTransferEnabled && (
                          <span className="text-[#718078]">
                            Aucun moyen de paiement activé.
                          </span>
                        )}
                    </div>
                  </div>

                  <details className="mt-6 rounded-xl bg-[#F8F6EF] p-4">
                    <summary className="cursor-pointer font-semibold text-[#075B48]">
                      Modifier cette session et ses moyens de paiement
                    </summary>

                    <form action={updateSession} className="mt-5">
                      <input type="hidden" name="id" value={session.id} />
                      <SessionFields
                        seminars={seminarOptions}
                        session={session}
                      />
                      <button className="mt-6 rounded-xl bg-[#075B48] px-5 py-3 text-sm font-semibold text-white hover:bg-[#064838]">
                        Enregistrer les modifications
                      </button>
                    </form>
                  </details>

                  <div className="mt-5 flex flex-wrap gap-3">
                    {session.isActive ? (
                      <form action={deactivateSession}>
                        <input
                          type="hidden"
                          name="id"
                          value={session.id}
                        />
                        <button className="rounded-xl border border-[#BD8055] px-4 py-2 text-sm font-semibold text-[#BD8055] hover:bg-[#BD8055] hover:text-white">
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
                          disabled={session.status !== "OPEN"}
                          className="rounded-xl bg-[#075B48] px-4 py-2 text-sm font-semibold text-white hover:bg-[#064838] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Activer sur le site public
                        </button>
                      </form>
                    )}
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
