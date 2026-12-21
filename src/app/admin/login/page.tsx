
import { redirect } from "next/navigation";
import { getAdminSession } from "../../../../lib/auth";
import { loginAdmin } from "./actions";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function AdminLoginPage({
  searchParams,
}: LoginPageProps) {
  const session = await getAdminSession();

  if (session) {
    redirect("/admin");
  }

  const params = await searchParams;
  const hasError = params.error === "1";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F0E5] px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#075B48] text-2xl font-bold text-white">
            N
          </div>

          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#BD8055]">
            NEXA ACADEMY
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#263D35]">
            NEXA SEMINARY
          </h1>

          <p className="mt-2 text-sm text-[#718078]">
            Espace d'administration
          </p>
        </div>

        <div className="rounded-3xl border border-[#e5dfd0] bg-white p-7 shadow-xl sm:p-9">
          <h2 className="text-2xl font-bold text-[#263D35]">
            Connexion
          </h2>

          <p className="mt-2 text-sm text-[#718078]">
            Connectez-vous pour accéder à votre espace administrateur.
          </p>

          {hasError && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              Adresse e-mail ou mot de passe incorrect.
            </div>
          )}

          <form action={loginAdmin} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#263D35]"
              >
                Adresse e-mail
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
                maxLength={254}
                placeholder="admin@exemple.com"
                className="w-full rounded-xl border border-[#ded9cc] bg-[#F8F6EF] px-4 py-3 text-[#263D35] outline-none transition focus:border-[#075B48] focus:ring-2 focus:ring-[#075B48]/15"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#263D35]"
              >
                Mot de passe
              </label>

              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                maxLength={200}
                placeholder="Votre mot de passe"
                className="w-full rounded-xl border border-[#ded9cc] bg-[#F8F6EF] px-4 py-3 text-[#263D35] outline-none transition focus:border-[#075B48] focus:ring-2 focus:ring-[#075B48]/15"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#075B48] px-5 py-3.5 font-semibold text-white transition hover:bg-[#064838] focus:outline-none focus:ring-2 focus:ring-[#075B48] focus:ring-offset-2"
            >
              Se connecter
            </button>
          </form>

          <p className="mt-7 text-center text-xs text-[#718078]">
            Accès réservé aux administrateurs autorisés.
          </p>
        </div>

        <p className="mt-7 text-center text-xs text-[#718078]">
          © 2026 NEXA SEMINARY — Tous droits réservés.
        </p>
      </div>
    </main>
  );
}
