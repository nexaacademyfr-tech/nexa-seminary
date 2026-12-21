
import { getAdminSession, destroyAdminSession } from "../../../../lib/auth";
import { prisma } from "../../../../lib/prisma";
import { redirect } from "next/navigation";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatPrice(price: number, currency: string) {
  return `${new Intl.NumberFormat("fr-FR").format(price)} ${currency}`;
}

export default async function AdminDashboardPage() {
  const admin = await getAdminSession();

  if (!admin) redirect("/admin/login");

  async function logout() {
    "use server";
    await destroyAdminSession();
    redirect("/admin/login");
  }

  const [
    seminarsCount,
    sessionsCount,
    activeSessionsCount,
    participantsCount,
    confirmedCount,
    pendingCount,
    cancelledCount,
    presentCount,
    absentCount,
    activeSession,
    recentRegistrations,
  ] = await Promise.all([
    prisma.seminar.count({
      where: { isArchived: false },
    }),
    prisma.seminarSession.count(),
    prisma.seminarSession.count({
      where: {
        isActive: true,
        status: "OPEN",
      },
    }),
    prisma.registration.count({
      where: { status: { not: "CANCELLED" } },
    }),
    prisma.registration.count({
      where: { status: "CONFIRMED" },
    }),
    prisma.registration.count({
      where: { status: "PENDING" },
    }),
    prisma.registration.count({
      where: { status: "CANCELLED" },
    }),
    prisma.registration.count({
      where: {
        status: { not: "CANCELLED" },
        attendance: "PRESENT",
      },
    }),
    prisma.registration.count({
      where: {
        status: { not: "CANCELLED" },
        attendance: "ABSENT",
      },
    }),
    prisma.seminarSession.findFirst({
      where: {
        isActive: true,
        status: "OPEN",
        seminar: {
          isArchived: false,
        },
      },
      include: {
        seminar: true,
      },
    }),
    prisma.registration.findMany({
      take: 5,
      orderBy: {
        registeredAt: "desc",
      },
      include: {
        session: {
          include: {
            seminar: true,
          },
        },
      },
    }),
  ]);

  const activeSessionRegistrations = activeSession
    ? await prisma.registration.count({
        where: {
          sessionId: activeSession.id,
          status: { not: "CANCELLED" },
        },
      })
    : 0;

  const remainingPlaces =
    activeSession?.capacity !== null && activeSession
      ? Math.max(0, activeSession.capacity - activeSessionRegistrations)
      : null;

  const modules = [
    {
      title: "Séminaires",
      description: "Créer et gérer les thèmes de séminaires.",
      href: "/admin/seminars",
      available: true,
    },
    {
      title: "Sessions",
      description: "Programmer et activer les sessions publiques.",
      href: "/admin/sessions",
      available: true,
    },
    {
      title: "Participants",
      description: "Consulter et gérer les inscriptions.",
      href: "/admin/participants",
      available: true,
    },
    {
      title: "Présences",
      description: "Suivre la participation aux séminaires.",
      href: "/admin/participants",
      available: true,
    },
    {
      title: "Statistiques",
      description: "Consulter les données et les résultats.",
      href: "#statistiques",
      available: true,
    },
    {
      title: "Paramètres",
      description: "Configurer votre plateforme.",
      available: false,
    },
  ];

  const statistics = [
    {
      label: "Séminaires",
      value: seminarsCount,
      description: "Thèmes non archivés",
    },
    {
      label: "Sessions",
      value: sessionsCount,
      description: `${activeSessionsCount} session(s) active(s)`,
    },
    {
      label: "Participants",
      value: participantsCount,
      description: "Inscriptions non annulées",
    },
    {
      label: "Confirmées",
      value: confirmedCount,
      description: "Inscriptions confirmées",
    },
    {
      label: "En attente",
      value: pendingCount,
      description: "Inscriptions à traiter",
    },
    {
      label: "Présents",
      value: presentCount,
      description: "Participants présents",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F4F0E5]">
      {/* Header */}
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

          <form action={logout}>
            <button className="rounded-xl border border-[#075B48] px-4 py-2 text-sm font-semibold text-[#075B48] transition hover:bg-[#075B48] hover:text-white">
              Déconnexion
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Welcome */}
        <div>
          <p className="text-sm font-semibold tracking-widest text-[#BD8055]">
            ESPACE ADMINISTRATEUR
          </p>

          <h2 className="mt-2 text-3xl font-bold text-[#263D35]">
            Bienvenue, {admin.name}
          </h2>

          <p className="mt-3 text-[#718078]">
            Gérez vos séminaires, vos sessions et vos participants depuis cet espace.
          </p>
        </div>

        {/* Statistics */}
        <section id="statistiques" className="mt-10">
          <div className="mb-5">
            <h3 className="text-xl font-bold text-[#075B48]">
              Vue d’ensemble
            </h3>
            <p className="mt-1 text-sm text-[#718078]">
              Les données actualisées de votre plateforme.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {statistics.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[#e5dfd0] bg-white p-6 shadow-sm"
              >
                <p className="text-sm font-semibold text-[#718078]">
                  {item.label}
                </p>

                <p className="mt-3 text-3xl font-black text-[#075B48]">
                  {item.value.toLocaleString("fr-FR")}
                </p>

                <p className="mt-2 text-xs text-[#718078]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Additional statistics */}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#e5dfd0] bg-white p-5">
              <p className="text-sm font-semibold text-[#718078]">
                Inscriptions annulées
              </p>
              <p className="mt-2 text-2xl font-black text-[#BD8055]">
                {cancelledCount.toLocaleString("fr-FR")}
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5dfd0] bg-white p-5">
              <p className="text-sm font-semibold text-[#718078]">
                Participants absents
              </p>
              <p className="mt-2 text-2xl font-black text-[#BD8055]">
                {absentCount.toLocaleString("fr-FR")}
              </p>
            </div>
          </div>
        </section>

        {/* Active session */}
        <section className="mt-12">
          <h3 className="text-xl font-bold text-[#075B48]">
            Session publique
          </h3>

          <div className="mt-5 rounded-2xl border border-[#e5dfd0] bg-white p-6 shadow-sm">
            {activeSession ? (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-[#075B48]/10 px-4 py-2 text-xs font-bold text-[#075B48]">
                    SESSION ACTIVE
                  </span>

                  <a
                    href="/admin/sessions"
                    className="text-sm font-semibold text-[#BD8055] hover:text-[#075B48]"
                  >
                    Gérer les sessions →
                  </a>
                </div>

                <h4 className="mt-5 text-2xl font-bold text-[#263D35]">
                  {activeSession.title || activeSession.seminar.title}
                </h4>

                <p className="mt-2 text-sm text-[#718078]">
                  {activeSession.seminar.title}
                </p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs text-[#718078]">Date</p>
                    <p className="mt-1 font-bold text-[#263D35]">
                      {formatDate(activeSession.startsAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#718078]">Lieu</p>
                    <p className="mt-1 font-bold text-[#263D35]">
                      {activeSession.location}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#718078]">
                      Participation
                    </p>
                    <p className="mt-1 font-bold text-[#263D35]">
                      {formatPrice(
                        Number(activeSession.price),
                        activeSession.currency
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#718078]">
                      Participants inscrits
                    </p>
                    <p className="mt-1 font-bold text-[#263D35]">
                      {activeSessionRegistrations}
                    </p>
                  </div>
                </div>

                {remainingPlaces !== null && activeSession.capacity !== null && (
  <div className="mt-6 border-t border-[#e5dfd0] pt-5">
    <div className="flex items-center justify-between text-sm">
      <span className="font-semibold text-[#52665C]">
        Places disponibles
      </span>
      <span className="font-bold text-[#075B48]">
        {remainingPlaces} / {activeSession.capacity}
      </span>
    </div>

    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#e5dfd0]">
      <div
        className="h-full rounded-full bg-[#075B48]"
        style={{
          width: `${
            activeSession.capacity > 0
              ? Math.min(
                  100,
                  (activeSessionRegistrations / activeSession.capacity) * 100
                )
              : 100
          }%`,
        }}
      />
    </div>
  </div>
)}
              </div>
            ) : (
              <div className="py-5 text-center">
                <h4 className="text-lg font-bold text-[#263D35]">
                  Aucune session active
                </h4>
                <p className="mt-2 text-sm text-[#718078]">
                  Activez une session pour la rendre visible sur le site public.
                </p>
                <a
                  href="/admin/sessions"
                  className="mt-5 inline-flex rounded-xl bg-[#075B48] px-5 py-3 text-sm font-bold text-white hover:bg-[#064A3B]"
                >
                  Gérer les sessions →
                </a>
              </div>
            )}
          </div>
        </section>

        {/* Recent registrations */}
        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-[#075B48]">
                Inscriptions récentes
              </h3>
              <p className="mt-1 text-sm text-[#718078]">
                Les cinq dernières inscriptions enregistrées.
              </p>
            </div>

            <a
              href="/admin/participants"
              className="text-sm font-semibold text-[#BD8055] hover:text-[#075B48]"
            >
              Voir tous les participants →
            </a>
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border border-[#e5dfd0] bg-white shadow-sm">
            {recentRegistrations.length > 0 ? (
              <div className="divide-y divide-[#e5dfd0]">
                {recentRegistrations.map((registration) => (
                  <div
                    key={registration.id}
                    className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-bold text-[#263D35]">
                        {registration.fullName}
                      </p>

                      <p className="mt-1 text-xs text-[#718078]">
                        {registration.code} · {registration.phone}
                      </p>

                      <p className="mt-1 text-xs text-[#718078]">
                        {registration.session.title ||
                          registration.session.seminar.title}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                          registration.status === "CONFIRMED"
                            ? "bg-[#075B48]/10 text-[#075B48]"
                            : registration.status === "PENDING"
                              ? "bg-[#BD8055]/15 text-[#8D573A]"
                              : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {registration.status === "CONFIRMED"
                          ? "Confirmée"
                          : registration.status === "PENDING"
                            ? "En attente"
                            : "Annulée"}
                      </span>

                      <p className="mt-2 text-xs text-[#718078]">
                        {formatDate(registration.registeredAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-[#718078]">
                Aucune inscription enregistrée pour le moment.
              </div>
            )}
          </div>
        </section>

        {/* Modules */}
        <section className="mt-14">
          <h3 className="text-xl font-bold text-[#075B48]">
            Modules de gestion
          </h3>

          <p className="mt-1 text-sm text-[#718078]">
            Accédez aux différents espaces de gestion de NEXA SEMINARY.
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#e5dfd0] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <h4 className="text-lg font-bold text-[#075B48]">
                  {item.title}
                </h4>

                <p className="mt-2 text-sm text-[#718078]">
                  {item.description}
                </p>

                {item.available && item.href ? (
                  <a
                    href={item.href}
                    className="mt-5 inline-flex items-center gap-2 font-semibold text-[#BD8055] hover:text-[#075B48]"
                  >
                    Accéder au module
                    <span aria-hidden="true">→</span>
                  </a>
                ) : (
                  <span className="mt-5 inline-block text-xs font-semibold text-[#BD8055]">
                    BIENTÔT DISPONIBLE
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
