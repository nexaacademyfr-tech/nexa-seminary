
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
  "w-full rounded-xl border border-[#ded9cc] bg-[#F8F6EF] px-4 py-3 text-sm text-[#263D35] outline-none focus:border-[#075B48] focus:ring-2 focus:ring-[#075B48]/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#263D35]";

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
    <main className="min-h-screen bg-[#F4F0E5] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <a
            href="/admin"
            className="text-sm font-semibold text-[#075B48] hover:underline"
          >
            ← Retour au tableau de bord
          </a>

          <div className="mt-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#BD8055]">
              Administration
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#263D35]">
              Gestion des séminaires
            </h1>
            <p className="mt-2 text-sm text-[#718078]">
              Créez, modifiez et organisez les séminaires de NEXA Academy.
            </p>
          </div>
        </div>

        {params.success && messages[params.success] && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-800">
            {messages[params.success]}
          </div>
        )}

        {params.error && errors[params.error] && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {errors[params.error]}
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e5dfd0] bg-white p-5">
            <p className="text-sm text-[#718078]">Total des séminaires</p>
            <p className="mt-2 text-3xl font-bold text-[#075B48]">
              {seminars.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5dfd0] bg-white p-5">
            <p className="text-sm text-[#718078]">Séminaires actifs</p>
            <p className="mt-2 text-3xl font-bold text-[#075B48]">
              {activeSeminars.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5dfd0] bg-white p-5">
            <p className="text-sm text-[#718078]">Séminaires archivés</p>
            <p className="mt-2 text-3xl font-bold text-[#BD8055]">
              {archivedSeminars.length}
            </p>
          </div>
        </div>

        <section className="mb-10 rounded-2xl border border-[#e5dfd0] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-[#263D35]">
            Créer un nouveau séminaire
          </h2>

          <p className="mt-2 text-sm text-[#718078]">
            Enregistrez un nouveau thème de séminaire dans la plateforme.
          </p>

          <form action={createSeminar} className="mt-7 space-y-5">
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
              <p className="mt-2 text-xs text-[#718078]">
                Vous pourrez ajouter une véritable gestion de fichiers ultérieurement.
              </p>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#075B48] px-6 py-3 font-semibold text-white transition hover:bg-[#064838]"
            >
              + Créer le séminaire
            </button>
          </form>
        </section>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-[#263D35]">
                Séminaires enregistrés
              </h2>
              <p className="mt-1 text-sm text-[#718078]">
                Consultez et modifiez les informations de chaque séminaire.
              </p>
            </div>
            <span className="rounded-full bg-[#075B48]/10 px-4 py-2 text-sm font-semibold text-[#075B48]">
              {seminars.length} séminaire(s)
            </span>
          </div>

          {seminars.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cfc8b8] bg-white px-6 py-14 text-center">
              <h3 className="text-lg font-bold text-[#263D35]">
                Aucun séminaire enregistré
              </h3>
              <p className="mt-2 text-sm text-[#718078]">
                Utilisez le formulaire ci-dessus pour créer votre premier séminaire.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {seminars.map((seminar) => (
                <article
                  key={seminar.id}
                  className="overflow-hidden rounded-2xl border border-[#e5dfd0] bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee9df] px-6 py-4">
                    <div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          seminar.isArchived
                            ? "bg-gray-100 text-gray-600"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {seminar.isArchived ? "Archivé" : "Actif"}
                      </span>
                    </div>

                    <span className="text-xs text-[#718078]">
                      {seminar._count.sessions} session(s) associée(s)
                    </span>
                  </div>

                  <div className="p-6">
                    {seminar.imageUrl && (
                      <div className="mb-5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={seminar.imageUrl}
                          alt={seminar.title}
                          className="max-h-56 w-full rounded-xl object-cover"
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

                      <button
                        type="submit"
                        className="rounded-xl bg-[#075B48] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#064838]"
                      >
                        Enregistrer les modifications
                      </button>
                    </form>

                    <div className="mt-6 flex flex-wrap gap-3 border-t border-[#eee9df] pt-5">
                      {seminar.isArchived ? (
                        <form action={restoreSeminar}>
                          <input
                            type="hidden"
                            name="id"
                            value={seminar.id}
                          />
                          <button
                            type="submit"
                            className="rounded-xl border border-[#075B48] px-5 py-2.5 text-sm font-semibold text-[#075B48] hover:bg-[#075B48] hover:text-white"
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
                            className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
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
