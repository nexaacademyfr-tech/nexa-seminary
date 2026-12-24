
import { prisma } from "../../../../../lib/prisma";
import {
  createSeminar,
  updateSeminar,
  archiveSeminar,
  restoreSeminar,
} from "./actions";

type PageProps = {
  searchParams: Promise<{
    success?: string;
    error?: string;
  }>;
};

const inputClass =
  "w-full rounded-xl border border-[#C6A747]/25 bg-[#0B241A] px-4 py-3 text-sm text-[#F2EBD8] outline-none transition placeholder:text-[#A9B3A9]/60 focus:border-[#C6A747] focus:ring-2 focus:ring-[#C6A747]/10";

const labelClass =
  "mb-2 block text-sm font-medium text-[#D8C477]";

const buttonPrimary =
  "inline-flex items-center justify-center rounded-xl border border-[#C6A747] bg-[#C6A747] px-5 py-3 text-sm font-bold text-[#061B14] transition hover:bg-[#D8C477]";

const buttonSecondary =
  "inline-flex items-center justify-center rounded-xl border border-[#C6A747]/40 px-5 py-2.5 text-sm font-semibold text-[#D8C477] transition hover:bg-[#C6A747] hover:text-[#061B14]";

export default async function SeminarsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  const seminars = await prisma.seminar.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { sessions: true },
      },
    },
  });

  const activeSeminars = seminars.filter((item) => !item.isArchived);
  const archivedSeminars = seminars.filter((item) => item.isArchived);

  const messages: Record<string, string> = {
    created: "Le séminaire a été créé avec succès.",
    updated: "Le séminaire a été modifié avec succès.",
    archived: "Le séminaire a été archivé.",
    restored: "Le séminaire a été restauré.",
  };

  const errors: Record<string, string> = {
    invalid: "Veuillez vérifier les informations saisies.",
    notfound: "Le séminaire demandé est introuvable.",
    active:
      "Impossible d'archiver ce séminaire : une session est encore active.",
  };

  return (
    <main className="min-h-screen bg-[#061B14] px-4 py-8 text-[#F2EBD8] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-9">
          <a
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#C6A747] transition hover:text-[#D8C477]"
          >
            <span>←</span>
            Retour au tableau de bord
          </a>

          <div className="mt-7 border-b border-[#C6A747]/20 pb-7">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#C6A747]">
              NEXA SEMINARY · ADMINISTRATION
            </p>
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-wide text-[#F2EBD8] sm:text-4xl">
              Gestion des séminaires
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A9B3A9]">
              Créez, modifiez et organisez les séminaires de NEXA Academy
              depuis votre espace d'administration.
            </p>
          </div>
        </div>

        {params.success && messages[params.success] && (
          <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-950/50 px-5 py-4 text-sm text-emerald-300">
            <span className="mr-2">✓</span>
            {messages[params.success]}
          </div>
        )}

        {params.error && errors[params.error] && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-950/40 px-5 py-4 text-sm text-red-300">
            <span className="mr-2">!</span>
            {errors[params.error]}
          </div>
        )}

        <div className="mb-9 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#C6A747]/20 bg-[#10271E] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A9B3A9]">
              Total des séminaires
            </p>
            <p className="mt-3 font-serif text-4xl text-[#F2EBD8]">
              {seminars.length.toString().padStart(2, "0")}
            </p>
            <div className="mt-4 h-px w-12 bg-[#C6A747]" />
          </div>

          <div className="rounded-2xl border border-[#C6A747]/20 bg-[#10271E] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A9B3A9]">
              Séminaires actifs
            </p>
            <p className="mt-3 font-serif text-4xl text-[#D8C477]">
              {activeSeminars.length.toString().padStart(2, "0")}
            </p>
            <div className="mt-4 h-px w-12 bg-[#C6A747]" />
          </div>

          <div className="rounded-2xl border border-[#C6A747]/20 bg-[#10271E] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A9B3A9]">
              Séminaires archivés
            </p>
            <p className="mt-3 font-serif text-4xl text-[#A9B3A9]">
              {archivedSeminars.length.toString().padStart(2, "0")}
            </p>
            <div className="mt-4 h-px w-12 bg-[#C6A747]/50" />
          </div>
        </div>

        <section className="mb-12 overflow-hidden rounded-2xl border border-[#C6A747]/25 bg-[#10271E]">
          <div className="border-b border-[#C6A747]/20 px-6 py-6 sm:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6A747]">
              Nouveau contenu
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F2EBD8]">
              Créer un nouveau séminaire
            </h2>
            <p className="mt-2 text-sm text-[#A9B3A9]">
              Enregistrez un nouveau thème de séminaire dans la plateforme.
            </p>
          </div>

          <form action={createSeminar} className="space-y-6 p-6 sm:p-8">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="title" className={labelClass}>
                  Titre du séminaire *
                </label>
                <input
                  id="title"
                  name="title"
                  required
                  maxLength={150}
                  placeholder="Ex. Entrepreneuriat et innovation"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="category" className={labelClass}>
                  Catégorie
                </label>
                <input
                  id="category"
                  name="category"
                  maxLength={100}
                  placeholder="Ex. Business et digital"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className={labelClass}>
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                required
                rows={5}
                maxLength={10000}
                placeholder="Présentez le contenu et les objectifs du séminaire..."
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="imageUrl" className={labelClass}>
                URL de l'image ou de l'affiche
              </label>
              <input
                id="imageUrl"
                name="imageUrl"
                type="url"
                maxLength={1000}
                placeholder="https://exemple.com/image.jpg"
                className={inputClass}
              />
              <p className="mt-2 text-xs text-[#A9B3A9]">
                Vous pourrez ajouter une véritable gestion de fichiers
                ultérieurement.
              </p>
            </div>

            <div className="border-t border-[#C6A747]/15 pt-5">
              <button type="submit" className={buttonPrimary}>
                + Créer le séminaire
              </button>
            </div>
          </form>
        </section>

        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6A747]">
                Bibliothèque de contenu
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F2EBD8] sm:text-3xl">
                Séminaires enregistrés
              </h2>
              <p className="mt-2 text-sm text-[#A9B3A9]">
                Consultez et modifiez les informations de chaque séminaire.
              </p>
            </div>

            <span className="rounded-full border border-[#C6A747]/30 bg-[#10271E] px-4 py-2 text-xs font-semibold text-[#D8C477]">
              {seminars.length} séminaire(s)
            </span>
          </div>

          {seminars.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C6A747]/30 bg-[#10271E] px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A747]/30 text-2xl text-[#C6A747]">
                +
              </div>
              <h3 className="mt-5 font-serif text-xl font-semibold text-[#F2EBD8]">
                Aucun séminaire enregistré
              </h3>
              <p className="mt-2 text-sm text-[#A9B3A9]">
                Utilisez le formulaire ci-dessus pour créer votre premier
                séminaire.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {seminars.map((seminar) => (
                <article
                  key={seminar.id}
                  className="overflow-hidden rounded-2xl border border-[#C6A747]/20 bg-[#10271E]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C6A747]/15 px-6 py-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                          seminar.isArchived
                            ? "border-white/15 bg-white/5 text-[#A9B3A9]"
                            : "border-emerald-500/30 bg-emerald-950/50 text-emerald-300"
                        }`}
                      >
                        {seminar.isArchived ? "Archivé" : "Actif"}
                      </span>

                      {seminar.category && (
                        <span className="text-xs text-[#C6A747]">
                          {seminar.category}
                        </span>
                      )}
                    </div>

                    <span className="text-xs text-[#A9B3A9]">
                      {seminar._count.sessions} session(s) associée(s)
                    </span>
                  </div>

                  <div className="p-6 sm:p-8">
                    {seminar.imageUrl && (
                      <div className="mb-6 overflow-hidden rounded-xl border border-[#C6A747]/15">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={seminar.imageUrl}
                          alt={seminar.title}
                          className="max-h-64 w-full object-cover"
                        />
                      </div>
                    )}

                    <form action={updateSeminar} className="space-y-5">
                      <input
                        type="hidden"
                        name="id"
                        value={seminar.id}
                      />

                      <div className="grid gap-5 md:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`title-${seminar.id}`}
                            className={labelClass}
                          >
                            Titre
                          </label>
                          <input
                            id={`title-${seminar.id}`}
                            name="title"
                            required
                            maxLength={150}
                            defaultValue={seminar.title}
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`category-${seminar.id}`}
                            className={labelClass}
                          >
                            Catégorie
                          </label>
                          <input
                            id={`category-${seminar.id}`}
                            name="category"
                            maxLength={100}
                            defaultValue={seminar.category ?? ""}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor={`description-${seminar.id}`}
                          className={labelClass}
                        >
                          Description
                        </label>
                        <textarea
                          id={`description-${seminar.id}`}
                          name="description"
                          required
                          rows={4}
                          maxLength={10000}
                          defaultValue={seminar.description}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`image-${seminar.id}`}
                          className={labelClass}
                        >
                          URL de l'image ou de l'affiche
                        </label>
                        <input
                          id={`image-${seminar.id}`}
                          name="imageUrl"
                          type="url"
                          maxLength={1000}
                          defaultValue={seminar.imageUrl ?? ""}
                          className={inputClass}
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-3 border-t border-[#C6A747]/15 pt-5">
                        <button
                          type="submit"
                          className={buttonPrimary}
                        >
                          Enregistrer les modifications
                        </button>
                      </div>
                    </form>

                    <div className="mt-5 flex flex-wrap gap-3 border-t border-[#C6A747]/15 pt-5">
                      {seminar.isArchived ? (
                        <form action={restoreSeminar}>
                          <input
                            type="hidden"
                            name="id"
                            value={seminar.id}
                          />
                          <button
                            type="submit"
                            className={buttonSecondary}
                          >
                            Restaurer le séminaire
                          </button>
                        </form>
                      ) : (
                        <form action={archiveSeminar}>
                          <input
                            type="hidden"
                            name="id"
                            value={seminar.id}
                          />
                          <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-xl border border-red-400/30 px-5 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-950/50"
                          >
                            Archiver le séminaire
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
