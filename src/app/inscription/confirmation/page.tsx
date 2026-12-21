
import Link from "next/link";
import { prisma } from "../../../../lib/prisma";

function getPaymentMethodLabel(method: string) {
  switch (method) {
    case "MONCASH":
      return "MonCash";
    case "NATCASH":
      return "NatCash";
    case "BANK_TRANSFER":
      return "Virement bancaire";
    default:
      return method;
  }
}

function getPaymentStatusLabel(status: string) {
  switch (status) {
    case "PENDING":
      return "En attente de vérification";
    case "APPROVED":
      return "Paiement approuvé";
    case "REJECTED":
      return "Paiement rejeté";
    case "PAID":
      return "Payé";
    case "UNPAID":
      return "Non payé";
    default:
      return status;
  }
}

function getRegistrationStatusLabel(status: string) {
  switch (status) {
    case "CONFIRMED":
      return "Inscription confirmée";
    case "PENDING":
      return "En attente de validation";
    case "CANCELLED":
      return "Inscription annulée";
    default:
      return status;
  }
}

export default async function RegistrationConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  const code = String(params.code ?? "").trim();

  const registration = code
    ? await prisma.registration.findUnique({
        where: { code },
        select: {
          code: true,
          fullName: true,
          seminarTitleSnapshot: true,
          sessionDateSnapshot: true,
          locationSnapshot: true,
          priceSnapshot: true,
          status: true,
          paymentStatus: true,
          payments: {
            orderBy: {
              submittedAt: "desc",
            },
            take: 1,
            select: {
              method: true,
              amount: true,
              currency: true,
              payerName: true,
              payerPhone: true,
              transactionReference: true,
              status: true,
            },
          },
        },
      })
    : null;

  const payment = registration?.payments[0] ?? null;

  const isFree =
    registration !== null &&
    Number(registration.priceSnapshot) <= 0;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F0E5] px-6 py-12">
      <section className="w-full max-w-xl rounded-3xl border border-[#e5dfd0] bg-white p-8 text-center shadow-sm">
        {registration ? (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e7f2ed] text-3xl text-[#075B48]">
              {registration.status === "CONFIRMED" ? "✓" : "!"}
            </div>

            <p className="mt-6 text-sm font-semibold tracking-widest text-[#BD8055]">
              NEXA SEMINARY
            </p>

            <h1 className="mt-3 text-3xl font-bold text-[#075B48]">
              {registration.status === "CONFIRMED"
                ? "Inscription confirmée !"
                : "Inscription enregistrée !"}
            </h1>

            <p className="mt-3 text-[#718078]">
              Félicitations {registration.fullName}, votre demande
              d'inscription a bien été enregistrée.
            </p>

            <div className="mt-8 rounded-2xl bg-[#F8F6EF] p-6 text-left">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#BD8055]">
                Votre code d'inscription
              </p>

              <p className="mt-2 break-all text-2xl font-bold text-[#075B48]">
                {registration.code}
              </p>

              <div className="mt-6 space-y-3 text-sm">
                <p>
                  <strong className="text-[#263D35]">Séminaire :</strong>{" "}
                  {registration.seminarTitleSnapshot}
                </p>

                <p>
                  <strong className="text-[#263D35]">Date :</strong>{" "}
                  {registration.sessionDateSnapshot.toLocaleString(
                    "fr-FR",
                    {
                      timeZone: "America/Port-au-Prince",
                      dateStyle: "long",
                      timeStyle: "short",
                    }
                  )}
                </p>

                <p>
                  <strong className="text-[#263D35]">Lieu :</strong>{" "}
                  {registration.locationSnapshot}
                </p>

                <p>
                  <strong className="text-[#263D35]">
                    Frais de participation :
                  </strong>{" "}
                  {Number(registration.priceSnapshot).toLocaleString(
                    "fr-FR"
                  )}{" "}
                  HTG
                </p>

                <p>
                  <strong className="text-[#263D35]">
                    Statut de l'inscription :
                  </strong>{" "}
                  {getRegistrationStatusLabel(registration.status)}
                </p>

                <p>
                  <strong className="text-[#263D35]">
                    Statut du paiement :
                  </strong>{" "}
                  {getPaymentStatusLabel(registration.paymentStatus)}
                </p>
              </div>
            </div>

            {payment && (
              <div className="mt-6 rounded-2xl border border-[#e5dfd0] p-6 text-left">
                <h2 className="text-lg font-bold text-[#075B48]">
                  Détails du paiement
                </h2>

                <div className="mt-4 space-y-3 text-sm">
                  <p>
                    <strong className="text-[#263D35]">
                      Mode de paiement :
                    </strong>{" "}
                    {getPaymentMethodLabel(payment.method)}
                  </p>

                  <p>
                    <strong className="text-[#263D35]">
                      Montant :
                    </strong>{" "}
                    {Number(payment.amount).toLocaleString("fr-FR")}{" "}
                    {payment.currency}
                  </p>

                  {payment.payerName && (
                    <p>
                      <strong className="text-[#263D35]">
                        Nom du payeur :
                      </strong>{" "}
                      {payment.payerName}
                    </p>
                  )}

                  {payment.payerPhone && (
                    <p>
                      <strong className="text-[#263D35]">
                        Téléphone du payeur :
                      </strong>{" "}
                      {payment.payerPhone}
                    </p>
                  )}

                  {payment.transactionReference && (
                    <p>
                      <strong className="text-[#263D35]">
                        Référence de la transaction :
                      </strong>{" "}
                      <span className="break-all">
                        {payment.transactionReference}
                      </span>
                    </p>
                  )}

                  <p>
                    <strong className="text-[#263D35]">
                      Vérification :
                    </strong>{" "}
                    {getPaymentStatusLabel(payment.status)}
                  </p>
                </div>
              </div>
            )}

            {!isFree &&
              registration.paymentStatus === "PENDING" && (
                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm leading-6 text-amber-900">
                  Votre paiement a été soumis avec succès. Il est
                  actuellement en attente de vérification par
                  l'administration de NEXA Academy. Votre inscription
                  sera confirmée après validation du paiement.
                </div>
              )}

            {registration.paymentStatus === "PAID" && (
              <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-left text-sm leading-6 text-green-800">
                Votre paiement a été validé. Merci pour votre confiance !
              </div>
            )}

            {registration.paymentStatus === "REJECTED" && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-left text-sm leading-6 text-red-800">
                Votre paiement n'a pas été accepté. Veuillez contacter
                l'équipe NEXA Academy pour obtenir de l'assistance.
              </div>
            )}

            <p className="mt-6 text-sm leading-6 text-[#718078]">
              Conservez votre code d'inscription. Il vous servira
              de référence auprès de l'équipe NEXA Academy.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-[#075B48]">
              Inscription introuvable
            </h1>

            <p className="mt-3 text-sm text-[#718078]">
              Nous n'avons pas trouvé cette référence d'inscription.
              Veuillez vérifier votre code.
            </p>
          </>
        )}

        <Link
          href="/"
          className="mt-8 inline-flex rounded-xl bg-[#075B48] px-6 py-3 font-semibold text-white hover:bg-[#064838]"
        >
          Retour à l'accueil
        </Link>
      </section>
    </main>
  );
}
