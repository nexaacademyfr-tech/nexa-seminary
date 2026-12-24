
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "../../../../lib/auth";

const navigation = [
  {
    label: "GÉNÉRAL",
    items: [
      { name: "Tableau de bord", href: "/admin", icon: "⌂" },
    ],
  },
  {
    label: "GESTION ACADÉMIQUE",
    items: [
      { name: "Séminaires", href: "/admin/seminars", icon: "▤" },
      { name: "Sessions", href: "/admin/sessions", icon: "◷" },
      { name: "Participants", href: "/admin/participants", icon: "♙" },
    ],
  },
  {
    label: "SUIVI",
    items: [
      { name: "Présences", href: "/admin/participants", icon: "✓" },
      { name: "Statistiques", href: "/admin", icon: "▥" },
    ],
  },
];

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const admin = await getAdminSession();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#061B14] text-[#F2EBD8] lg:flex">
      <aside className="w-full border-b border-[#C6A747]/20 bg-[#081F17] lg:sticky lg:top-0 lg:h-screen lg:w-[270px] lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 border-b border-[#C6A747]/20 px-6 py-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C6A747]/50 bg-[#C6A747]/10 text-xl font-bold text-[#C6A747]">
            N
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-[#C6A747]">
              NEXA ACADEMY
            </p>
            <h1 className="mt-1 text-lg font-semibold tracking-wide text-[#F2EBD8]">
              SEMINARY
            </h1>
          </div>
        </div>

        <div className="px-4 py-5 lg:h-[calc(100vh-105px)] lg:overflow-y-auto">
          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A9B3A9]">
            Espace administration
          </p>

          <nav className="space-y-6">
            {navigation.map((group) => (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.2em] text-[#C6A747]/70">
                  {group.label}
                </p>

                <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
                  {group.items.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="flex shrink-0 items-center gap-3 rounded-xl border border-transparent px-3 py-3 text-sm font-medium text-[#C5CEC5] transition hover:border-[#C6A747]/20 hover:bg-[#24382D] hover:text-[#F2EBD8]"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#24382D] text-base text-[#C6A747]">
                        {item.icon}
                      </span>
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className="mt-8 border-t border-[#C6A747]/20 pt-5">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#A9B3A9] transition hover:bg-[#24382D] hover:text-[#C6A747]"
            >
              <span className="text-lg">↗</span>
              Voir le site public
            </Link>
          </div>

          <div className="mt-6 rounded-xl border border-[#C6A747]/20 bg-[#24382D]/60 p-4">
            <p className="text-xs font-semibold tracking-wider text-[#C6A747]">
              NEXA SEMINARY
            </p>
            <p className="mt-2 text-xs leading-5 text-[#A9B3A9]">
              Plateforme officielle de gestion des séminaires de NEXA Academy.
            </p>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#C6A747]/20 bg-[#061B14]/95 px-5 py-4 backdrop-blur-md sm:px-8">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.25em] text-[#C6A747]">
              NEXA ACADEMY
            </p>
            <p className="mt-1 text-sm font-medium text-[#F2EBD8]">
              Administration centrale
            </p>
          </div>

          <span className="rounded-full border border-[#C6A747]/30 bg-[#C6A747]/10 px-3 py-2 text-xs font-semibold text-[#C6A747]">
            Administrateur
          </span>
        </header>

        <div className="min-h-[calc(100vh-73px)]">
          {children}
        </div>
      </div>
    </div>
  );
}
