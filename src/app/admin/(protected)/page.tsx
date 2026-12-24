
import Link from "next/link";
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

const cardClass =
  "rounded-2xl border border-[#C6A747]/20 bg-[#10271E] p-6 shadow-lg shadow-black/10";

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
    prisma.seminar.count({ where: { isArchived: false } }),
    prisma.seminarSession.count(),
    prisma.seminarSession.count({
      where: { isActive: true, status: "OPEN" },
    }),
    prisma.registration.count({
      where: { status: { not: "CANCELLED" } },
    }),
    prisma.registration.count({ where: { status: "CONFIRMED" } }),
    prisma.registration.count({ where: { status: "PENDING" } }),
    prisma.registration.count({ where: { status: "CANCELLED" } }),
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
        seminar: { isArchived: false },
      },
      include: { seminar: true },
    }),
    prisma.registration.findMany({
      take: 5,
      orderBy: { registeredAt: "desc" },
      include: {
        session: {
          include: { seminar: true },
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

  const statistics = [
    {
      label: "Séminaires",
      value: seminarsCount,
      description: "Thèmes non archivés",
      icon: "▤",
    },
    {
      label: "Sessions",
      value: sessionsCount,
      description: `${activeSessionsCount} session(s) active(s)`,
      icon: "◷",
    },
    {
      label: "Participants",
      value: participantsCount,
      description: "Inscriptions non annulées",
      icon: "♙",
    },
    {
      label: "Confirmées",
      value: confirmedCount,
      description: "Inscriptions confirmées",
      icon: "✓",
    },
    {
      label: "En attente",
      value: pendingCount,
      description: "Inscriptions à traiter",
      icon: "◷",
    },
    {
      label: "Présents",
      value: presentCount,
      description: "Participants présents",
      icon: "✦",
    },
  ];

  const modules = [
    {
      number: "01",
      icon: "▤",
      title: "Séminaires",
      description: "Créer et gérer les thèmes de séminaires.",
      href: "/admin/seminars",
    },
    {
      number: "02",
      icon: "◷",
      title: "Sessions",
      description: "Programmer et activer les sessions publiques.",
      href: "/admin/sessions",
    },
    {
      number: "03",
      icon: "♙",
      title: "Participants",
      description: "Consulter et gérer les inscriptions.",
      href: "/admin/participants",
    },
    {
      number: "04",
      icon: "✓",
      title: "Présences",
      description: "Suivre la participation aux séminaires.",
      href: "/admin/participants",
    },
    {
      number: "05",
      icon: "▥",
      title: "Statistiques",
      description: "Consulter les données et les résultats.",
      href: "#statistiques",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10">

      {/* Welcome */}
      <section className="relative overflow-hidden rounded-3xl border border-[#C6A747]/30 bg-gradient-to-br from-[#19352A] via-[#10271E] to-[#081B14] p-7 shadow-2xl shadow-black/20 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-[#C6A747]/10" />
        <div className="pointer-events-none absolute -right-5 -top-12 h-44 w-44 rounded-full border border-[#C6A747]/10" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.3em] text-[#C6A747]">
              ESPACE ADMINISTRATEUR
            </p>

            <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight text-[#F2EBD8] sm:text-4xl">
              Bienvenue, {admin.name}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#B8C4B9]">
              Pilotez vos séminaires, vos sessions et vos participants
              depuis votre espace central de gestion.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/admin/sessions"
                className="rounded-xl bg-[#C6A747] px-5 py-3 text-sm font-bold text-[#061B14] transition hover:bg-[#D8C477]"
              >
                Gérer les sessions →
              </Link>

              <Link
                href="/admin/participants"
                className="rounded-xl border border-[#C6A747]/40 px-5 py-3 text-sm font-semibold text-[#F2EBD8] transition hover:bg-[#C6A747]/10"
              >
                Voir les participants
              </Link>
            </div>
          </div>

          <form action={logout}>
            <button className="rounded-xl border border-[#C6A747]/40 px-5 py-3 text-sm font-semibold text-[#E4D9B7] transition hover:bg-[#C6A747] hover:text-[#061B14]">
              Déconnexion
            </button>
          </form>
        </div>
      </section>

      {/* Statistics */}
      <section id="statistiques" className="mt-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A747]">
              INDICATEURS CLÉS
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F2EBD8]">
              Vue d’ensemble
            </h2>
            <p className="mt-2 text-sm text-[#A9B3A9]">
              Les données de votre plateforme.
            </p>
          </div>
          <span className="rounded-full border border-[#C6A747]/20 bg-[#10271E] px-4 py-2 text-xs text-[#C6A747]">
            Données en direct
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {statistics.map((item) => (
            <article key={item.label} className={cardClass}>
              <div className="flex items-start justify-between">
                <p className="text-sm font-medium text-[#A9B3A9]">
                  {item.label}
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C6A747]/20 bg-[#C6A747]/10 text-lg text-[#C6A747]">
                  {item.icon}
                </span>
              </div>

              <p className="mt-5 text-4xl font-semibold tracking-tight text-[#F2EBD8]">
                {item.value.toLocaleString("fr-FR")}
              </p>

              <p className="mt-2 text-xs text-[#A9B3A9]">
                {item.description}
              </p>

              <div className="mt-5 h-px bg-gradient-to-r from-[#C6A747]/40 to-transparent" />
            </article>
          ))}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className={cardClass}>
            <p className="text-sm text-[#A9B3A9]">Inscriptions annulées</p>
            <p className="mt-3 text-3xl font-semibold text-[#D8C477]">
              {cancelledCount.toLocaleString("fr-FR")}
            </p>
          </div>

          <div className={cardClass}>
            <p className="text-sm text-[#A9B3A9]">Participants absents</p>
            <p className="mt-3 text-3xl font-semibold text-[#D8C477]">
              {absentCount.toLocaleString("fr-FR")}
            </p>
          </div>
        </div>
      </section>

      {/* Active session */}
      <section className="mt-12">
        <div className="mb-5">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A747]">
            PUBLICATION
          </p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F2EBD8]">
            Session publique
          </h2>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#C6A747]/25 bg-[#10271E] shadow-lg shadow-black/10">
          {activeSession ? (
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#C6A747]/30 bg-[#C6A747]/10 px-4 py-2 text-xs font-bold tracking-wider text-[#D8C477]">
                  <span className="h-2 w-2 rounded-full bg-[#C6A747]" />
                  SESSION ACTIVE
                </span>

                <Link
                  href="/admin/sessions"
                  className="text-sm font-semibold text-[#C6A747] hover:text-[#F2EBD8]"
                >
                  Gérer les sessions →
                </Link>
              </div>

              <h3 className="mt-6 font-serif text-2xl font-semibold text-[#F2EBD8] sm:text-3xl">
                {activeSession.title || activeSession.seminar.title}
              </h3>

              <p className="mt-2 text-sm text-[#A9B3A9]">
                {activeSession.seminar.title}
              </p>

              <div className="mt-8 grid gap-6 border-t border-[#C6A747]/15 pt-7 sm:grid-cols-2 xl:grid-cols-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#A9B3A9]">
                    Date
                  </p>
                  <p className="mt-2 font-semibold text-[#F2EBD8]">
                    {formatDate(activeSession.startsAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-[#A9B3A9]">
                    Lieu
                  </p>
                  <p className="mt-2 font-semibold text-[#F2EBD8]">
                    {activeSession.location}
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-[#A9B3A9]">
                    Participation
                  </p>
                  <p className="mt-2 font-semibold text-[#D8C477]">
                    {formatPrice(
                      Number(activeSession.price),
                      activeSession.currency
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-[#A9B3A9]">
                    Participants inscrits
                  </p>
                  <p className="mt-2 font-semibold text-[#F2EBD8]">
                    {activeSessionRegistrations}
                  </p>
                </div>
              </div>

              {remainingPlaces !== null && activeSession.capacity !== null && (
                <div className="mt-8 border-t border-[#C6A747]/15 pt-6">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-[#A9B3A9]">
                      Places disponibles
                    </span>
                    <span className="font-bold text-[#D8C477]">
                      {remainingPlaces} / {activeSession.capacity}
                    </span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#24382D]">
                    <div
                      className="h-full rounded-full bg-[#C6A747] transition-all"
                      style={{
                        width: `${
                          activeSession.capacity > 0
                            ? Math.min(
                                100,
                                (activeSessionRegistrations /
                                  activeSession.capacity) *
                                  100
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
            <div className="px-6 py-12 text-center sm:px-10">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C6A747]/25 bg-[#C6A747]/10 text-2xl text-[#C6A747]">
                ◷
              </span>
              <h3 className="mt-5 font-serif text-xl font-semibold text-[#F2EBD8]">
                Aucune session active
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#A9B3A9]">
                Activez une session pour la rendre visible sur le site public.
              </p>
              <Link
                href="/admin/sessions"
                className="mt-6 inline-flex rounded-xl bg-[#C6A747] px-5 py-3 text-sm font-bold text-[#061B14] hover:bg-[#D8C477]"
              >
                Gérer les sessions →
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Recent registrations */}
      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A747]">
              ACTIVITÉ RÉCENTE
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F2EBD8]">
              Inscriptions récentes
            </h2>
            <p className="mt-2 text-sm text-[#A9B3A9]">
              Les cinq dernières inscriptions enregistrées.
            </p>
          </div>

          <Link
            href="/admin/participants"
            className="text-sm font-semibold text-[#C6A747] hover:text-[#F2EBD8]"
          >
            Tous les participants →
          </Link>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-[#C6A747]/20 bg-[#10271E]">
          {recentRegistrations.length > 0 ? (
            <div className="divide-y divide-[#C6A747]/10">
              {recentRegistrations.map((registration) => (
                <div
                  key={registration.id}
                  className="flex flex-col justify-between gap-4 p-5 transition hover:bg-[#19352A]/50 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#F2EBD8]">
                      {registration.fullName}
                    </p>
                    <p className="mt-1 text-xs text-[#A9B3A9]">
                      {registration.code} · {registration.phone}
                    </p>
                    <p className="mt-2 text-xs text-[#C6A747]">
                      {registration.session.title ||
                        registration.session.seminar.title}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold ${
                        registration.status === "CONFIRMED"
                          ? "border-[#C6A747]/30 bg-[#C6A747]/10 text-[#D8C477]"
                          : registration.status === "PENDING"
                            ? "border-orange-300/20 bg-orange-300/10 text-orange-200"
                            : "border-white/10 bg-white/5 text-[#A9B3A9]"
                      }`}
                    >
                      {registration.status === "CONFIRMED"
                        ? "Confirmée"
                        : registration.status === "PENDING"
                          ? "En attente"
                          : "Annulée"}
                    </span>

                    <p className="text-xs text-[#A9B3A9]">
                      {formatDate(registration.registeredAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-[#A9B3A9]">
              Aucune inscription enregistrée pour le moment.
            </div>
          )}
        </div>
      </section>

      {/* Modules */}
      <section className="mt-12 pb-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A747]">
            ESPACES DE TRAVAIL
          </p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F2EBD8]">
            Modules de gestion
          </h2>
          <p className="mt-2 text-sm text-[#A9B3A9]">
            Accédez aux différents espaces de gestion de NEXA SEMINARY.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {modules.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group rounded-2xl border border-[#C6A747]/20 bg-[#10271E] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#C6A747]/60 hover:bg-[#19352A] hover:shadow-xl hover:shadow-black/20"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C6A747]/20 bg-[#C6A747]/10 text-xl text-[#C6A747]">
                  {item.icon}
                </span>
                <span className="text-xs font-semibold tracking-widest text-[#C6A747]/60">
                  {item.number}
                </span>
              </div>

              <h3 className="mt-6 text-lg font-semibold text-[#F2EBD8] transition group-hover:text-[#D8C477]">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#A9B3A9]">
                {item.description}
              </p>

              <div className="mt-6 flex items-center justify-between border-t border-[#C6A747]/15 pt-4">
                <span className="text-sm font-semibold text-[#C6A747]">
                  Accéder au module
                </span>
                <span className="text-[#C6A747] transition group-hover:translate-x-1">
                  →
                </span>
              </div>
            </Link>
          ))}

          <div className="rounded-2xl border border-dashed border-[#C6A747]/20 bg-[#10271E]/40 p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C6A747]/15 bg-[#C6A747]/5 text-xl text-[#C6A747]/60">
              ⚙
            </span>
            <h3 className="mt-6 text-lg font-semibold text-[#A9B3A9]">
              Paramètres
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#829187]">
              Configuration générale de votre plateforme.
            </p>
            <span className="mt-6 inline-block text-xs font-semibold tracking-wider text-[#C6A747]/70">
              BIENTÔT DISPONIBLE
            </span>
          </div>
        </div>
      </section>

    </main>
  );
}
