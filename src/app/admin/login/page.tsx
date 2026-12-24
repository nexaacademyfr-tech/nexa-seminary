
import { redirect } from "next/navigation";
import { getAdminSession } from "../../../../lib/auth";
import { loginAdmin } from "./actions";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

const inputClass =
  "w-full rounded-xl border border-[#C6A747]/25 bg-[#061B14] px-4 py-3.5 text-sm text-[#F2EBD8] outline-none transition placeholder:text-[#A9B3A9]/50 focus:border-[#C6A747] focus:ring-2 focus:ring-[#C6A747]/15";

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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#061B14] px-5 py-12 text-[#F2EBD8]">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full border border-[#C6A747]/10" />
      <div className="pointer-events-none absolute -left-28 -top-28 h-72 w-72 rounded-full border border-[#C6A747]/10" />
      <div className="pointer-events-none absolute -bottom-48 -right-40 h-[500px] w-[500px] rounded-full border border-[#C6A747]/10" />

      <div className="relative z-10 w-full max-w-md">
        {/* Brand */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#C6A747]/50 bg-[#10271E] shadow-[0_0_40px_rgba(198,167,71,0.08)]">
            <span className="font-serif text-4xl font-semibold text-[#C6A747]">
              N
            </span>
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.35em] text-[#C6A747]">
            NEXA ACADEMY
          </p>

          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-wide text-[#F2EBD8]">
            NEXA SEMINARY
          </h1>

          <div className="mx-auto mt-4 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-[#C6A747]/50" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#C6A747]" />
            <span className="h-px w-10 bg-[#C6A747]/50" />
          </div>

          <p className="mt-4 text-sm tracking-wide text-[#A9B3A9]">
            Espace d'administration
          </p>
        </div>

        {/* Login card */}
        <section className="rounded-3xl border border-[#C6A747]/25 bg-[#10271E] p-7 shadow-2xl shadow-black/30 sm:p-9">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C6A747]">
              Administration centrale
            </p>

            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#F2EBD8]">
              Connexion
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#A9B3A9]">
              Connectez-vous pour accéder à votre espace administrateur.
            </p>
          </div>

          {hasError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200"
            >
              Adresse e-mail ou mot de passe incorrect.
            </div>
          )}

          <form action={loginAdmin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#D8C477]"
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
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#D8C477]"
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
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-[#C6A747] px-5 py-4 text-sm font-bold tracking-wide text-[#061B14] transition hover:bg-[#D8C477] focus:outline-none focus:ring-2 focus:ring-[#C6A747] focus:ring-offset-2 focus:ring-offset-[#10271E]"
            >
              Se connecter
              <span className="ml-2">→</span>
            </button>
          </form>

          <div className="mt-7 border-t border-[#C6A747]/15 pt-6 text-center">
            <div className="flex items-center justify-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C6A747]" />
              <p className="text-xs text-[#A9B3A9]">
                Accès réservé aux administrateurs autorisés.
              </p>
            </div>
          </div>
        </section>

        <p className="mt-8 text-center text-xs text-[#A9B3A9]/70">
          © 2026 NEXA SEMINARY — Tous droits réservés.
        </p>
      </div>
    </main>
  );
}
