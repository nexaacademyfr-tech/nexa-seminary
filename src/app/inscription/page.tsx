
import Link from "next/link";
import { prisma } from "../../../lib/prisma";
import { registerParticipant } from "./actions";
import PaymentFields from "./PaymentFields";

type Props = {
  searchParams: Promise<{ error?: string }>;
};

export default async function RegistrationPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const session = await prisma.seminarSession.findFirst({
    where: {
      isActive: true,
      status: "OPEN",
    },
    include: {
      seminar: true,
    },
  });

  const now = new Date();

  const registrationAvailable =
    session !== null &&
    !session.seminar.isArchived &&
    session.registrationOpen &&
    (!session.registrationDeadline ||
      session.registrationDeadline >= now);

  let placesRemaining: number | null = null;

  if (session && session.capacity !== null) {
    const registered = await prisma.registration.count({
      where: {
        sessionId: session.id,
        status: { not: "CANCELLED" },
      },
    });

    placesRemaining = Math.max(0, session.capacity - registered);
  }

  const errors: Record<string, string> = {
    invalid: "Veuillez vérifier les informations saisies.",
    "no-session": "Aucune session n'est actuellement disponible.",
    closed: "Les inscriptions pour cette session sont fermées.",
    deadline: "La date limite d'inscription est dépassée.",
    duplicate:
      "Ce numéro de téléphone est déjà inscrit à cette session.",
    full: "Désolé, cette session a atteint sa capacité maximale.",
    general:
      "Une erreur est survenue. Veuillez réessayer dans quelques instants.",
  };

  const errorMessage = params.error
    ? errors[params.error]
    : undefined;

  const paymentMethods = session
    ? [
        ...(session.monCashEnabled
          ? [
              {
                value: "MONCASH",
                label: "MonCash",
                details: [
                  `Numéro : ${session.monCashNumber}`,
                  `Nom du compte : ${session.monCashAccountName}`,
                ],
              },
            ]
          : []),
        ...(session.natCashEnabled
          ? [
              {
                value: "NATCASH",
                label: "NatCash",
                details: [
                  `Numéro : ${session.natCashNumber}`,
                  `Nom du compte : ${session.natCashAccountName}`,
                ],
              },
            ]
          : []),
        ...(session.bankTransferEnabled
          ? [
              {
                value: "BANK_TRANSFER",
                label: "Transfert bancaire",
                details: [
                  `Banque : ${session.bankName}`,
                  `Nom du compte : ${session.bankAccountName}`,
                  `Numéro de compte : ${session.bankAccountNumber}`,
                  ...(session.bankBranch
                    ? [`Succursale : ${session.bankBranch}`]
                    : []),
                  ...(session.bankInstructions
                    ? [session.bankInstructions]
                    : []),
                ].filter(Boolean),
              },
            ]
          : []),
      ]
    : [];

  // Se pri enskripsyon an sèlman ki detèmine si peman nesesè.
  const isPaidSession = session
    ? Number(session.registrationPrice) > 0
    : false;

  return (
    <main className="min-h-screen bg-[#F4F0E5]">
      <header className="border-b border-[#e5dfd0] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/" className="block">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#BD8055]">
              NEXA ACADEMY
            </p>
            <h1 className="text-xl font-bold text-[#075B48]">
              NEXA SEMINARY
            </h1>
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold text-[#075B48] hover:text-[#BD8055]"
          >
            Retour à l'accueil
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="text-center">
          <p className="text-sm font-semibold tracking-widest text-[#BD8055]">
            INSCRIPTION EN LIGNE
          </p>
          <h2 className="mt-3 text-3xl font-bold text-[#263D35] md:text-4xl">
            Réservez votre place
          </h2>
          <p className="mt-3 text-[#718078]">
            Remplissez le formulaire pour vous inscrire au séminaire.
          </p>
        </div>

        {errorMessage && (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {errorMessage}
          </div>
        )}

        {!session || !registrationAvailable ? (
          <section className="mt-10 rounded-2xl border border-[#e5dfd0] bg-white p-8 text-center shadow-sm">
            <h3 className="text-xl font-bold text-[#075B48]">
              {session
                ? "Les inscriptions ne sont pas disponibles"
                : "Aucun séminaire ouvert actuellement"}
            </h3>
            <p className="mt-3 text-sm leading-6 text-[#718078]">
              Consultez notre site ultérieurement pour découvrir
              les prochaines sessions de NEXA Academy.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex rounded-xl bg-[#075B48] px-6 py-3 font-semibold text-white hover:bg-[#064838]"
            >
              Retour à l'accueil
            </Link>
          </section>
        ) : placesRemaining === 0 ? (
          <section className="mt-10 rounded-2xl border border-[#e5dfd0] bg-white p-8 text-center shadow-sm">
            <h3 className="text-xl font-bold text-[#075B48]">
              Les places sont épuisées
            </h3>
            <p className="mt-3 text-sm text-[#718078]">
              Cette session a atteint sa capacité maximale.
            </p>
          </section>
        ) : (
          <>
            <section className="mt-10 rounded-2xl border border-[#e5dfd0] bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#BD8055]">
                SESSION DISPONIBLE
              </p>

              <h3 className="mt-2 text-2xl font-bold text-[#075B48]">
                {session.title || session.seminar.title}
              </h3>

              {session.title && (
                <p className="mt-1 text-sm text-[#718078]">
                  {session.seminar.title}
                </p>
              )}

              <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-[#718078]">Date et heure</p>
                  <p className="mt-1 font-semibold text-[#263D35]">
                    {session.startsAt.toLocaleString("fr-FR", {
                      timeZone: "America/Port-au-Prince",
                      dateStyle: "full",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <div>
                  <p className="text-[#718078]">Lieu</p>
                  <p className="mt-1 font-semibold text-[#263D35]">
                    {session.location}
                  </p>
                  {session.address && (
                    <p className="mt-1 text-[#718078]">
                      {session.address}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-[#718078]">
                    Frais d'inscription
                  </p>
                  <p className="mt-1 font-semibold text-[#263D35]">
                    {Number(session.registrationPrice).toLocaleString(
                      "fr-FR"
                    )}{" "}
                    HTG
                  </p>
                </div>

                <div>
                  <p className="text-[#718078]">
                    Frais de participation
                  </p>
                  <p className="mt-1 font-semibold text-[#263D35]">
                    {Number(session.price).toLocaleString("fr-FR")} HTG
                  </p>
                </div>

                <div>
                  <p className="text-[#718078]">Places disponibles</p>
                  <p className="mt-1 font-semibold text-[#263D35]">
                    {placesRemaining === null
                      ? "Places non limitées"
                      : placesRemaining}
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-6 rounded-2xl border border-[#e5dfd0] bg-white p-6 shadow-sm">
              <h3 className="text-xl font-bold text-[#075B48]">
                Vos informations
              </h3>
              <p className="mt-2 text-sm text-[#718078]">
                Les champs marqués d'un astérisque sont obligatoires.
              </p>

              <form action={registerParticipant} className="mt-6 space-y-5">
                <input
                  type="hidden"
                  name="sessionId"
                  value={session.id}
                />

                <div className="hidden" aria-hidden="true">
                  <label>
                    Site web
                    <input
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </label>
                </div>

                <label className="block text-sm font-semibold text-[#263D35]">
                  Nom complet *
                  <input
                    name="fullName"
                    required
                    minLength={3}
                    maxLength={150}
                    autoComplete="name"
                    placeholder="Votre nom et prénom"
                    className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal outline-none focus:border-[#075B48]"
                  />
                </label>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-[#263D35]">
                    Téléphone *
                    <input
                      name="phone"
                      type="tel"
                      required
                      minLength={8}
                      maxLength={25}
                      autoComplete="tel"
                      placeholder="Ex. 3341-9648"
                      className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal outline-none focus:border-[#075B48]"
                    />
                  </label>

                  <label className="block text-sm font-semibold text-[#263D35]">
                    Adresse e-mail
                    <input
                      name="email"
                      type="email"
                      maxLength={150}
                      autoComplete="email"
                      placeholder="exemple@email.com"
                      className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal outline-none focus:border-[#075B48]"
                    />
                  </label>

                  <label className="block text-sm font-semibold text-[#263D35]">
                    Organisation / Institution
                    <input
                      name="organization"
                      maxLength={150}
                      placeholder="Nom de votre organisation"
                      className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal outline-none focus:border-[#075B48]"
                    />
                  </label>

                  <label className="block text-sm font-semibold text-[#263D35]">
                    Profession / Activité
                    <input
                      name="profession"
                      maxLength={150}
                      placeholder="Votre profession"
                      className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal outline-none focus:border-[#075B48]"
                    />
                  </label>
                </div>

                <label className="block text-sm font-semibold text-[#263D35]">
                  Informations complémentaires
                  <textarea
                    name="notes"
                    maxLength={1000}
                    rows={4}
                    placeholder="Facultatif"
                    className="mt-2 w-full rounded-xl border border-[#e5dfd0] px-4 py-3 font-normal outline-none focus:border-[#075B48]"
                  />
                </label>

                {isPaidSession && (
                  <PaymentFields methods={paymentMethods} />
                )}

                <button
                  type="submit"
                  disabled={isPaidSession && paymentMethods.length === 0}
                  className="w-full rounded-xl bg-[#075B48] px-6 py-4 font-semibold text-white transition hover:bg-[#064838] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Confirmer mon inscription
                </button>

                <p className="text-center text-xs leading-5 text-[#718078]">
                  En soumettant ce formulaire, vous confirmez
                  l'exactitude des informations fournies.
                </p>
              </form>
            </section>
          </>
        )}
      </div>

      <footer className="border-t border-[#e5dfd0] bg-white px-6 py-6 text-center text-sm text-[#718078]">
        © {new Date().getFullYear()} NEXA SEMINARY — NEXA Academy
      </footer>
    </main>
  );
}
