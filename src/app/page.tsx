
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

const domains = [
  "Entrepreneuriat",
  "Compétences numériques",
  "Développement personnel",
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
    <main className="min-h-screen overflow-hidden bg-[#061B14] text-[#F2EBD8]">
      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-[#C6A747]/15 bg-[#061B14]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-[#C6A747]/70 text-xl font-serif font-bold text-[#C6A747]">
              N
            </div>
            <div>
              <div className="text-lg font-bold tracking-[2px] text-[#F2EBD8]">
                NEXA <span className="text-[#C6A747]">SEMINARY</span>
              </div>
              <div className="text-[9px] uppercase tracking-[3px] text-[#A7AD9C]">
                NEXA Academy
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-[11px] font-semibold uppercase tracking-[1.5px] text-[#D4D5C7] md:flex">
            <a href="#accueil" className="transition hover:text-[#C6A747]">
              Accueil
            </a>
            <a href="#seminaires" className="transition hover:text-[#C6A747]">
              Séminaires
            </a>
            <a href="#domaines" className="transition hover:text-[#C6A747]">
              Programmes
            </a>
            <a href="#apropos" className="transition hover:text-[#C6A747]">
              À propos
            </a>
            <a href="#contact" className="transition hover:text-[#C6A747]">
              Contact
            </a>
          </nav>

          <Link
            href={canRegister ? "/inscription" : "#seminaires"}
            className="bg-[#C6A747] px-5 py-3 text-[10px] font-black uppercase tracking-[1.5px] text-[#061B14] transition hover:bg-[#E0C66B]"
          >
            {canRegister ? "S'inscrire" : "Découvrir"}
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section
        id="accueil"
        className="relative isolate border-b border-[#C6A747]/20"
      >
        <div className="absolute -left-40 top-10 h-[500px] w-[500px] rounded-full bg-[#17402B]/40 blur-[120px]" />
        <div className="absolute right-0 top-0 h-full w-px bg-[#C6A747]/10" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-[1fr_0.95fr] md:py-28 lg:px-8 lg:py-32">
          <div>
            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-[#C6A747]/25 bg-[#C6A747]/5 px-4 py-2 text-[9px] font-bold uppercase tracking-[2px] text-[#D9C77D]">
              <span className="h-2 w-2 rounded-full bg-[#C6A747]" />
              NEXA Academy · Excellence & Innovation
            </div>

            <h1 className="max-w-2xl font-serif text-5xl leading-[1.12] tracking-tight text-[#F2EBD8] sm:text-6xl lg:text-[72px]">
              Le savoir est
              <br />
              une force.
              <br />
              <span className="italic text-[#C6A747]">
                L'avenir se construit.
              </span>
            </h1>

            <p className="mt-8 max-w-lg text-sm leading-8 text-[#B8C0B2] sm:text-base">
              Découvrez une nouvelle expérience d'apprentissage. Participez
              à des séminaires enrichissants, développez vos compétences et
              donnez une nouvelle dimension à vos ambitions.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#seminaires"
                className="inline-flex items-center gap-3 bg-[#C6A747] px-7 py-4 text-xs font-black uppercase tracking-[1px] text-[#061B14] transition hover:bg-[#E0C66B]"
              >
                Explorer les séminaires
                <span className="text-lg">→</span>
              </a>

              <a
                href="#apropos"
                className="inline-flex items-center border border-[#C6A747]/40 px-7 py-4 text-xs font-bold uppercase tracking-[1px] text-[#F2EBD8] transition hover:bg-[#C6A747]/10"
              >
                Notre vision
              </a>
            </div>

            <div className="mt-14 flex flex-wrap gap-9 border-t border-[#C6A747]/20 pt-7">
              <div>
                <p className="font-serif text-2xl text-[#C6A747]">01</p>
                <p className="mt-1 text-[9px] uppercase tracking-[2px] text-[#A7AD9C]">
                  Apprendre
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#C6A747]">02</p>
                <p className="mt-1 text-[9px] uppercase tracking-[2px] text-[#A7AD9C]">
                  Développer
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#C6A747]">03</p>
                <p className="mt-1 text-[9px] uppercase tracking-[2px] text-[#A7AD9C]">
                  Entreprendre
                </p>
              </div>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto w-full max-w-[530px]">
            <div className="absolute -inset-4 border border-[#C6A747]/15" />

            <div className="relative overflow-hidden border border-[#C6A747]/30 bg-[#102A1D] p-3">
              <div className="relative min-h-[430px] overflow-hidden bg-[#183628] sm:min-h-[490px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1100&q=85"
                  alt="Participants à une rencontre professionnelle et éducative"
                  className="absolute inset-0 h-full w-full object-cover opacity-80"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#061B14] via-[#061B14]/20 to-[#061B14]/10" />

                <div className="absolute left-5 top-5 border border-[#C6A747]/50 bg-[#061B14]/80 px-4 py-2 text-[9px] font-bold uppercase tracking-[2px] text-[#E0C66B]">
                  NEXA SEMINARY
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-7 sm:p-9">
                  <div className="mb-4 h-px w-14 bg-[#C6A747]" />
                  <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#D9C77D]">
                    Education · Leadership · Excellence
                  </p>
                  <h2 className="mt-4 font-serif text-3xl leading-tight text-[#F2EBD8] sm:text-4xl">
                    L'excellence commence par la connaissance.
                  </h2>
                  <p className="mt-4 text-xs leading-6 text-[#C8CCBD]">
                    Une nouvelle vision de la formation et du développement
                    des compétences.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 px-3 py-4">
                <span className="text-[9px] font-bold uppercase tracking-[2px] text-[#B7BDAE]">
                  Formation & Compétences
                </span>
                <span className="text-[9px] font-bold uppercase tracking-[2px] text-[#C6A747]">
                  Depuis NEXA Academy
                </span>
              </div>
            </div>

            {activeSession && (
              <div className="absolute -bottom-7 -left-4 hidden max-w-[270px] border border-[#C6A747]/40 bg-[#102A1D] p-5 shadow-2xl sm:block md:-left-10">
                <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#C6A747]">
                  Prochain rendez-vous
                </p>
                <p className="mt-3 line-clamp-2 font-serif text-lg text-[#F2EBD8]">
                  {sessionTitle}
                </p>
                <p className="mt-2 text-[10px] text-[#B8C0B2]">
                  {formatDate(activeSession.startsAt)}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ACTIVE SEMINAR */}
      <section id="seminaires" className="bg-[#0A2118] py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[3px] text-[#C6A747]">
                Notre programme
              </p>
              <h2 className="mt-4 font-serif text-4xl text-[#F2EBD8] sm:text-5xl">
                Le rendez-vous à la une
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#A7B3A5]">
                Découvrez notre séminaire actuel et réservez votre place pour
                vivre une expérience d'apprentissage exceptionnelle.
              </p>
            </div>

            <span className="w-fit border border-[#C6A747]/30 px-4 py-2 text-[9px] font-bold uppercase tracking-[2px] text-[#D9C77D]">
              NEXA SEMINARY
            </span>
          </div>

          <div className="mt-12 border border-[#C6A747]/25 bg-[#102A1D]">
            {activeSession ? (
              <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
                <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden bg-[#183628]">
                  {activeSession.posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activeSession.posterUrl}
                      alt={`Affiche : ${sessionTitle}`}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <div className="relative px-8 text-center">
                      <p className="font-serif text-6xl font-bold tracking-widest text-[#F2EBD8]">
                        NEXA
                      </p>
                      <p className="mt-3 text-xs uppercase tracking-[6px] text-[#C6A747]">
                        SEMINARY
                      </p>
                      <div className="mx-auto mt-8 h-px w-16 bg-[#C6A747]" />
                      <p className="mt-6 text-xs text-[#B8C0B2]">
                        Formation · Compétences · Excellence
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
                  <span
                    className={`w-fit border px-4 py-2 text-[9px] font-bold uppercase tracking-[1.5px] ${
                      canRegister
                        ? "border-[#C6A747]/50 text-[#D9C77D]"
                        : "border-[#A7AD9C]/30 text-[#A7AD9C]"
                    }`}
                  >
                    {canRegister
                      ? "● Inscriptions ouvertes"
                      : isFull
                        ? "Séminaire complet"
                        : "Inscriptions fermées"}
                  </span>

                  {activeSession.seminar.category && (
                    <p className="mt-6 text-[10px] font-bold uppercase tracking-[2px] text-[#C6A747]">
                      {activeSession.seminar.category}
                    </p>
                  )}

                  <h3 className="mt-4 font-serif text-3xl leading-tight text-[#F2EBD8] sm:text-4xl">
                    {sessionTitle}
                  </h3>

                  <p className="mt-5 text-sm leading-7 text-[#B8C0B2]">
                    {activeSession.seminar.description}
                  </p>

                  <div className="mt-8 grid gap-6 border-y border-[#C6A747]/20 py-7 sm:grid-cols-2">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#C6A747]">
                        Date
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#F2EBD8]">
                        {formatDate(activeSession.startsAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#C6A747]">
                        Horaire
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#F2EBD8]">
                        {formatTime(activeSession.startsAt)}
                        {activeSession.endsAt &&
                          ` – ${formatTime(activeSession.endsAt)}`}
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#C6A747]">
                        Lieu
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#F2EBD8]">
                        {activeSession.location}
                      </p>
                      {activeSession.address && (
                        <p className="mt-1 text-xs text-[#A7B3A5]">
                          {activeSession.address}
                        </p>
                      )}
                    </div>

                    {remainingPlaces !== null && (
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#C6A747]">
                          Disponibilité
                        </p>
                        <p className="mt-2 text-sm font-semibold text-[#F2EBD8]">
                          {remainingPlaces > 0
                            ? `${remainingPlaces} place(s) disponible(s)`
                            : "Aucune place disponible"}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-7 grid gap-4 sm:grid-cols-2">
                    <div className="border border-[#C6A747]/25 bg-[#061B14]/50 p-5">
                      <p className="text-[9px] font-bold uppercase tracking-[1.5px] text-[#A7B3A5]">
                        Frais d'inscription
                      </p>
                      <p className="mt-3 font-serif text-2xl text-[#C6A747]">
                        {formatPrice(
                          Number(activeSession.registrationPrice),
                          activeSession.currency
                        )}
                      </p>
                    </div>

                    <div className="border border-[#C6A747]/25 bg-[#061B14]/50 p-5">
                      <p className="text-[9px] font-bold uppercase tracking-[1.5px] text-[#A7B3A5]">
                        Frais de participation
                      </p>
                      <p className="mt-3 font-serif text-2xl text-[#C6A747]">
                        {formatPrice(
                          Number(activeSession.price),
                          activeSession.currency
                        )}
                      </p>
                    </div>
                  </div>

                  {activeSession.registrationDeadline && (
                    <p className="mt-5 text-xs text-[#A7B3A5]">
                      Date limite d'inscription :{" "}
                      <strong className="text-[#F2EBD8]">
                        {formatDate(activeSession.registrationDeadline)}
                      </strong>
                    </p>
                  )}

                  {canRegister ? (
                    <Link
                      href="/inscription"
                      className="mt-8 inline-flex w-fit items-center gap-3 bg-[#C6A747] px-7 py-4 text-xs font-black uppercase tracking-[1px] text-[#061B14] transition hover:bg-[#E0C66B]"
                    >
                      Réserver ma place <span className="text-lg">→</span>
                    </Link>
                  ) : (
                    <span className="mt-8 inline-flex w-fit border border-[#A7AD9C]/30 px-6 py-4 text-xs font-bold text-[#A7AD9C]">
                      Les inscriptions ne sont pas disponibles
                    </span>
                  )}

                  <p className="mt-7 text-[10px] uppercase tracking-[1.5px] text-[#A7B3A5]">
                    Organisé par NEXA Academy
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
                <div className="flex min-h-[330px] items-center justify-center bg-[#183628] p-10 text-center">
                  <div>
                    <p className="font-serif text-6xl font-bold tracking-widest text-[#F2EBD8]">
                      NEXA
                    </p>
                    <p className="mt-3 text-xs uppercase tracking-[6px] text-[#C6A747]">
                      SEMINARY
                    </p>
                    <div className="mx-auto mt-8 h-px w-16 bg-[#C6A747]" />
                  </div>
                </div>

                <div className="flex flex-col justify-center p-8 sm:p-12">
                  <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#C6A747]">
                    Prochain rendez-vous
                  </p>
                  <h3 className="mt-5 font-serif text-3xl leading-tight text-[#F2EBD8]">
                    Un nouveau programme se prépare.
                  </h3>
                  <p className="mt-5 text-sm leading-8 text-[#B8C0B2]">
                    Les informations relatives à notre prochain séminaire
                    seront publiées ici. Revenez bientôt pour découvrir le
                    programme et réserver votre place.
                  </p>
                  <p className="mt-8 border-t border-[#C6A747]/20 pt-6 text-[10px] uppercase tracking-[2px] text-[#A7B3A5]">
                    Organisé par NEXA Academy
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* DOMAINS */}
      <section id="domaines" className="bg-[#061B14] py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#C6A747]">
              Nos domaines
            </p>
            <h2 className="mt-5 font-serif text-4xl leading-tight text-[#F2EBD8] sm:text-5xl">
              Des connaissances pour construire demain.
            </h2>
            <p className="mt-5 text-sm leading-8 text-[#A7B3A5]">
              Des expériences d'apprentissage pour développer les talents,
              encourager l'innovation et ouvrir de nouvelles perspectives.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {domains.map((domain, index) => (
              <div
                key={domain}
                className="group border border-[#C6A747]/20 bg-[#0A2118] p-8 transition duration-300 hover:-translate-y-2 hover:border-[#C6A747]/60"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-3xl text-[#C6A747]">
                    0{index + 1}
                  </span>
                  <span className="text-xl text-[#C6A747] transition group-hover:translate-x-1">
                    ↗
                  </span>
                </div>
                <div className="mt-10 h-px w-12 bg-[#C6A747] transition-all group-hover:w-20" />
                <h3 className="mt-7 font-serif text-2xl text-[#F2EBD8]">
                  {domain}
                </h3>
                <p className="mt-4 text-xs leading-7 text-[#A7B3A5]">
                  Découvrez de nouvelles connaissances et développez des
                  compétences utiles pour vos projets et votre avenir.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY NEXA */}
      <section id="apropos" className="bg-[#102A1D] py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#C6A747]">
                Pourquoi NEXA SEMINARY
              </p>
              <h2 className="mt-5 font-serif text-4xl leading-tight text-[#F2EBD8] sm:text-5xl">
                Une expérience qui va au-delà de la formation.
              </h2>
            </div>

            <div className="grid gap-8">
              {features.map((feature) => (
                <div
                  key={feature.number}
                  className="grid gap-5 border-b border-[#C6A747]/20 pb-8 sm:grid-cols-[70px_1fr]"
                >
                  <span className="font-serif text-3xl text-[#C6A747]">
                    {feature.number}
                  </span>
                  <div>
                    <h3 className="font-serif text-2xl text-[#F2EBD8]">
                      {feature.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-[#A7B3A5]">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#061B14] px-5 py-24 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden border border-[#C6A747]/30 bg-[#102A1D] px-7 py-16 text-center sm:px-16 sm:py-20">
          <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full border border-[#C6A747]/10" />
          <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full border border-[#C6A747]/10" />

          <div className="relative mx-auto max-w-3xl">
            <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#C6A747]">
              Votre avenir commence ici
            </p>

            <h2 className="mt-6 font-serif text-4xl leading-tight text-[#F2EBD8] sm:text-5xl">
              Investissez dans votre potentiel. Construisez votre avenir.
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-[#B8C0B2]">
              Rejoignez les activités de NEXA Academy et faites partie d'une
              communauté tournée vers la connaissance, l'innovation et
              l'excellence.
            </p>

            <Link
              href={canRegister ? "/inscription" : "#seminaires"}
              className="mt-10 inline-flex items-center gap-3 bg-[#C6A747] px-8 py-4 text-xs font-black uppercase tracking-[1px] text-[#061B14] transition hover:bg-[#E0C66B]"
            >
              {canRegister ? "Je réserve ma place" : "Découvrir le programme"}
              <span className="text-lg">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact" className="border-t border-[#C6A747]/20 bg-[#04140F]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 md:grid-cols-[1.3fr_0.7fr_0.7fr] lg:px-8">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center border border-[#C6A747]/60 font-serif text-xl font-bold text-[#C6A747]">
                N
              </div>
              <div className="text-lg font-bold tracking-[2px]">
                NEXA <span className="text-[#C6A747]">SEMINARY</span>
              </div>
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-8 text-[#A7B3A5]">
              La plateforme officielle des séminaires et des expériences
              d'apprentissage de NEXA Academy.
            </p>
          </div>

          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-[2px] text-[#C6A747]">
              Navigation
            </h3>
            <div className="mt-6 flex flex-col gap-4 text-xs text-[#B8C0B2]">
              <a href="#accueil" className="hover:text-[#C6A747]">Accueil</a>
              <a href="#seminaires" className="hover:text-[#C6A747]">Séminaires</a>
              <a href="#domaines" className="hover:text-[#C6A747]">Programmes</a>
              <a href="#apropos" className="hover:text-[#C6A747]">À propos</a>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-[2px] text-[#C6A747]">
              Notre engagement
            </h3>
            <p className="mt-6 text-xs leading-8 text-[#B8C0B2]">
              Formation
              <br />
              Compétences
              <br />
              Entrepreneuriat
              <br />
              Autonomie
            </p>
          </div>
        </div>

        {/* GOLD INFORMATION STRIP */}
        <div className="border-t border-[#C6A747]/20 bg-[#C6A747] px-5 py-3">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 text-center text-[9px] font-black uppercase tracking-[2px] text-[#061B14]">
            <span>Formation</span>
            <span>Excellence</span>
            <span>Innovation</span>
            <span>Entrepreneuriat</span>
            <span>Autonomie</span>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-5 py-6 text-[10px] text-[#849487] sm:flex-row lg:px-8">
          <p>© 2026 NEXA Academy. Tous droits réservés.</p>
          <p>Apprendre · Développer · Entreprendre · Réussir</p>
        </div>
      </footer>
    </main>
  );
}
