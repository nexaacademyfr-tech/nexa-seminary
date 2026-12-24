
import Link from "next/link";
import { prisma } from "../../lib/prisma";

const features = [
  {
    number: "01",
    title: "Apprentissage pratique",
    description:
      "Des connaissances concrètes et des compétences directement applicables dans la vie professionnelle.",
  },
  {
    number: "02",
    title: "Expertise et partage",
    description:
      "Des rencontres enrichissantes avec des intervenants et des personnes passionnées.",
  },
  {
    number: "03",
    title: "Opportunités et réseau",
    description:
      "Développez votre réseau, partagez vos expériences et créez de nouvelles opportunités.",
  },
];

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatTime(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatPrice(price: number, currency: string) {
  if (price === 0) return "Gratuit";

  return `${new Intl.NumberFormat("fr-FR").format(price)} ${currency}`;
}

export default async function Home() {
  const now = new Date();

  const activeSession = await prisma.seminarSession.findFirst({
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
  });

  const registrationCount = activeSession
    ? await prisma.registration.count({
        where: {
          sessionId: activeSession.id,
          status: {
            not: "CANCELLED",
          },
        },
      })
    : 0;

  const remainingPlaces =
    activeSession?.capacity !== null && activeSession
      ? Math.max(0, activeSession.capacity - registrationCount)
      : null;

  const deadlinePassed =
    !!activeSession?.registrationDeadline &&
    activeSession.registrationDeadline < now;

  const isFull = remainingPlaces !== null && remainingPlaces <= 0;

  const canRegister =
    !!activeSession &&
    activeSession.registrationOpen &&
    !deadlinePassed &&
    !isFull;

  const sessionTitle = activeSession
    ? activeSession.title || activeSession.seminar.title
    : "";

  return (
    <main className="min-h-screen bg-[#F4F0E5] text-[#263D35]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#075B48]/10 bg-[#F4F0E5]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#075B48] text-xl font-black text-[#F4F0E5]">
              N
            </div>
            <div>
              <div className="text-xl font-black tracking-tight text-[#075B48]">
                NEXA <span className="text-[#BD8055]">SEMINARY</span>
              </div>
              <div className="text-[9px] font-semibold uppercase tracking-[2px] text-[#718078]">
                NEXA Academy
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-9 text-sm font-semibold text-[#52665C] md:flex">
            <a href="#accueil" className="transition hover:text-[#BD8055]">
              Accueil
            </a>
            <a href="#seminaires" className="transition hover:text-[#BD8055]">
              Séminaires
            </a>
            <a href="#apropos" className="transition hover:text-[#BD8055]">
              À propos
            </a>
            <a href="#contact" className="transition hover:text-[#BD8055]">
              Contact
            </a>
          </nav>

          <Link
            href={canRegister ? "/inscription" : "#seminaires"}
            className="rounded-lg bg-[#075B48] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#075B48]/15 transition hover:bg-[#064A3B]"
          >
            Inscrit
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section
        id="accueil"
        className="relative isolate overflow-hidden bg-[#075B48]"
      >
        <div className="absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full border border-[#F4F0E5]/10" />
        <div className="absolute -right-20 -top-20 h-[350px] w-[350px] rounded-full border border-[#F4F0E5]/10" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-[#BD8055]/15 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 md:grid-cols-2 md:py-32 lg:px-8">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#F4F0E5]/20 bg-[#F4F0E5]/10 px-4 py-2 text-xs font-bold uppercase tracking-[2px] text-[#F4F0E5]">
              <span className="h-2 w-2 rounded-full bg-[#BD8055]" />
              La plateforme des séminaires NEXA Academy
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-[1.13] tracking-tight text-[#F4F0E5] sm:text-5xl lg:text-6xl">
              Apprenez.
              <span className="block text-[#D5A47E]">
                Développez-vous.
              </span>
              Construisez votre avenir.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#E3E9E1] md:text-lg">
              Découvrez des séminaires enrichissants, développez de nouvelles
              compétences et transformez vos ambitions en opportunités
              concrètes.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#seminaires"
                className="rounded-xl bg-[#BD8055] px-7 py-4 text-sm font-bold text-white shadow-xl shadow-black/10 transition hover:bg-[#A96D46]"
              >
                Découvrir les séminaires →
              </a>
              <a
                href="#apropos"
                className="rounded-xl border border-[#F4F0E5]/30 px-7 py-4 text-sm font-bold text-[#F4F0E5] transition hover:bg-[#F4F0E5]/10"
              >
                En savoir plus
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-5 rounded-[35px] bg-[#BD8055]/15 blur-2xl" />

            <div className="relative overflow-hidden rounded-[28px] border border-[#F4F0E5]/15 bg-[#F4F0E5]/10 p-7 shadow-2xl backdrop-blur">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[2px] text-[#E8C5A9]">
                  NEXA SEMINARY
                </span>
                <span className="rounded-full border border-[#BD8055]/40 bg-[#BD8055]/15 px-3 py-1 text-[10px] font-bold text-[#F4F0E5]">
                  LEARNING & GROWTH
                </span>
              </div>

              <div className="my-12 text-center">
                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-[30px] border border-[#F4F0E5]/20 bg-gradient-to-br from-[#BD8055] to-[#8D573A] text-5xl font-black text-white shadow-2xl">
                  N
                </div>
                <h2 className="mt-7 text-3xl font-black tracking-tight text-[#F4F0E5]">
                  NEXA SEMINARY
                </h2>
                <p className="mt-3 text-sm text-[#E3E9E1]">
                  Apprendre pour aller plus loin.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-[#F4F0E5]/15 pt-6 text-center">
                <div>
                  <div className="text-xl font-black text-[#F4F0E5]">01</div>
                  <div className="mt-1 text-[10px] text-[#D5DFD6]">
                    Apprendre
                  </div>
                </div>
                <div>
                  <div className="text-xl font-black text-[#F4F0E5]">02</div>
                  <div className="mt-1 text-[10px] text-[#D5DFD6]">
                    Développer
                  </div>
                </div>
                <div>
                  <div className="text-xl font-black text-[#F4F0E5]">03</div>
                  <div className="mt-1 text-[10px] text-[#D5DFD6]">
                    Réussir
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 md:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[3px] text-[#BD8055]">
              Notre vision
            </p>
            <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
              La connaissance est le début de chaque transformation.
            </h2>
          </div>

          <p className="max-w-xl text-base leading-8 text-[#718078]">
            NEXA SEMINARY est l’espace dédié aux rencontres, aux formations
            et aux séminaires organisés par NEXA Academy. Notre objectif est
            de rendre l’apprentissage accessible et de favoriser le
            développement des compétences.
          </p>
        </div>
      </section>

      {/* Active seminar */}
      <section id="seminaires" className="bg-[#F8F6EF] py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[3px] text-[#BD8055]">
                Programme actuel
              </p>
              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                Nos séminaires
              </h2>
              <p className="mt-3 text-[#718078]">
                Découvrez notre prochain rendez-vous et réservez votre place.
              </p>
            </div>

            <span className="w-fit rounded-full bg-[#075B48]/10 px-4 py-2 text-xs font-bold text-[#075B48]">
              NEXA Academy
            </span>
          </div>

          <div className="mt-12 overflow-hidden rounded-3xl border border-[#075B48]/10 bg-[#F4F0E5]">
            {activeSession ? (
              <div className="grid md:grid-cols-2">
                <div className="relative flex min-h-[350px] items-center justify-center overflow-hidden bg-gradient-to-br from-[#075B48] via-[#124D3D] to-[#263D35] p-10">
                  {activeSession.posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activeSession.posterUrl}
                      alt={`Affiche : ${sessionTitle}`}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center">
                      <div className="text-6xl font-black tracking-tight text-[#F4F0E5]">
                        NEXA
                      </div>
                      <div className="mt-2 text-sm font-semibold uppercase tracking-[5px] text-[#D5A47E]">
                        SEMINARY
                      </div>
                      <div className="mx-auto mt-6 h-1 w-16 rounded-full bg-[#BD8055]" />
                      <p className="mt-5 text-sm text-[#E3E9E1]">
                        Formation • Compétences • Excellence
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-center p-8 md:p-12">
                  <span
                    className={`w-fit rounded-full px-4 py-2 text-xs font-bold ${
                      canRegister
                        ? "bg-[#075B48]/10 text-[#075B48]"
                        : "bg-[#BD8055]/15 text-[#8D573A]"
                    }`}
                  >
                    {canRegister
                      ? "Inscriptions ouvertes"
                      : isFull
                        ? "Séminaire complet"
                        : "Inscriptions fermées"}
                  </span>

                  {activeSession.seminar.category && (
                    <p className="mt-5 text-xs font-bold uppercase tracking-[2px] text-[#BD8055]">
                      {activeSession.seminar.category}
                    </p>
                  )}

                  <h3 className="mt-4 text-2xl font-black tracking-tight">
                    {sessionTitle}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[#718078]">
                    {activeSession.seminar.description}
                  </p>

                  <div className="mt-7 grid gap-4 border-t border-[#075B48]/10 pt-6 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-[#718078]">
                        Date
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#263D35]">
                        {formatDate(activeSession.startsAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#718078]">
                        Heure
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#263D35]">
                        {formatTime(activeSession.startsAt)}
                        {activeSession.endsAt &&
                          ` – ${formatTime(activeSession.endsAt)}`}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#718078]">
                        Lieu
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#263D35]">
                        {activeSession.location}
                      </p>
                      {activeSession.address && (
                        <p className="mt-1 text-xs text-[#718078]">
                          {activeSession.address}
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#718078]">
                        Inscription
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#263D35]">
                        {formatPrice(
                          Number(activeSession.registrationPrice),
                          activeSession.currency
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#718078]">
                        Participation
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#263D35]">
                        {formatPrice(
                          Number(activeSession.price),
                          activeSession.currency
                        )}
                      </p>
                    </div>
                  </div>

                  {remainingPlaces !== null && (
                    <p className="mt-5 text-xs font-semibold text-[#718078]">
                      {remainingPlaces > 0
                        ? `${remainingPlaces} place(s) disponible(s)`
                        : "Aucune place disponible"}
                    </p>
                  )}

                  {activeSession.registrationDeadline && (
                    <p className="mt-2 text-xs text-[#718078]">
                      Date limite d’inscription :{" "}
                      {formatDate(activeSession.registrationDeadline)}
                    </p>
                  )}

                  {canRegister ? (
                    <Link
                      href="/inscription"
                      className="mt-8 inline-flex w-fit items-center rounded-xl bg-[#075B48] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-[#075B48]/15 transition hover:bg-[#064A3B]"
                    >
                      S’inscrire maintenant →
                    </Link>
                  ) : (
                    <span className="mt-8 inline-flex w-fit rounded-xl bg-[#075B48]/10 px-6 py-4 text-sm font-bold text-[#718078]">
                      Les inscriptions ne sont pas disponibles
                    </span>
                  )}

                  <div className="mt-8 border-t border-[#075B48]/10 pt-6 text-sm font-semibold text-[#52665C]">
                    Organisé par NEXA Academy
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid md:grid-cols-2">
                <div className="flex min-h-[300px] items-center justify-center bg-gradient-to-br from-[#075B48] via-[#124D3D] to-[#263D35] p-10">
                  <div className="text-center">
                    <div className="text-6xl font-black tracking-tight text-[#F4F0E5]">
                      NEXA
                    </div>
                    <div className="mt-2 text-sm font-semibold uppercase tracking-[5px] text-[#D5A47E]">
                      SEMINARY
                    </div>
                    <div className="mx-auto mt-6 h-1 w-16 rounded-full bg-[#BD8055]" />
                    <p className="mt-5 text-sm text-[#E3E9E1]">
                      Formation • Compétences • Excellence
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-center p-8 md:p-12">
                  <span className="w-fit rounded-full bg-[#BD8055]/15 px-4 py-2 text-xs font-bold text-[#8D573A]">
                    Programmation en cours
                  </span>
                  <h3 className="mt-6 text-2xl font-black tracking-tight">
                    Le prochain séminaire arrive bientôt.
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-[#718078]">
                    Les informations relatives à notre prochain séminaire
                    seront publiées ici. Revenez bientôt pour découvrir le
                    programme et ouvrir votre inscription.
                  </p>
                  <div className="mt-8 border-t border-[#075B48]/10 pt-6 text-sm font-semibold text-[#52665C]">
                    Organisé par NEXA Academy
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="apropos" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-black uppercase tracking-[3px] text-[#BD8055]">
            Pourquoi nous rejoindre ?
          </p>
          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
            Une expérience d’apprentissage qui va plus loin.
          </h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.number}
              className="rounded-2xl border border-[#075B48]/10 bg-[#F8F6EF] p-8 transition duration-300 hover:-translate-y-1 hover:border-[#BD8055]/50 hover:shadow-xl hover:shadow-[#263D35]/5"
            >
              <span className="text-sm font-black text-[#BD8055]">
                {feature.number}
              </span>
              <h3 className="mt-7 text-xl font-extrabold text-[#263D35]">
                {feature.title}
              </h3>
              <p className="mt-4 text-sm leading-7 text-[#718078]">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="px-5 pb-24 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#075B48] px-8 py-16 text-center sm:px-16">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#D5A47E]">
            Votre avenir commence ici
          </p>

          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-black tracking-tight text-[#F4F0E5] sm:text-4xl">
            Chaque compétence acquise est une nouvelle opportunité.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#E3E9E1]">
            Rejoignez les activités de NEXA Academy et faites partie d’une
            communauté tournée vers l’apprentissage et l’excellence.
          </p>

          <Link
            href={canRegister ? "/inscription" : "#seminaires"}
            className="mt-9 inline-flex rounded-xl bg-[#BD8055] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#A96D46]"
          >
            Découvrir le programme →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="border-t border-[#075B48]/10 bg-[#F8F6EF]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 py-10 md:flex-row md:items-center lg:px-8">
          <div>
            <div className="text-xl font-black text-[#075B48]">
              NEXA <span className="text-[#BD8055]">SEMINARY</span>
            </div>
            <p className="mt-2 text-xs text-[#718078]">
              La plateforme officielle des séminaires de NEXA Academy.
            </p>
          </div>

          <div className="text-xs leading-6 text-[#718078] md:text-right">
            <p>Apprendre • Développer • Entreprendre • Réussir</p>
            <p className="mt-1">
              © 2026 NEXA Academy. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
