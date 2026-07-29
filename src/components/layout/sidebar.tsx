"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/belege", label: "Belege", icon: "📄" },
  { href: "/rechnungen", label: "Rechnungen", icon: "🧾" },
  { href: "/kunden", label: "Kunden", icon: "👥" },
  { href: "/exporte", label: "Exporte", icon: "📥" },
  { href: "/einstellungen", label: "Einstellungen", icon: "⚙️" },
  { href: "/abonnement", label: "Abonnement", icon: "💳" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-gray-900 text-white">
      <div className="flex h-16 items-center px-6 border-b border-gray-800">
        <Link href="/dashboard" className="text-lg font-bold">
          Rechnungs<span className="text-primary-400">KI</span>
        </Link>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Hauptnavigation">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary-600 text-white"
                  : "text-gray-300 hover:bg-gray-800 hover:text-white"
              )}
              aria-current={active ? "page" : undefined}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-800">
        <p className="text-xs text-gray-500">
          Keine Steuerberatung. Nur Buchhaltungshilfe.
        </p>
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 flex z-40"
      aria-label="Mobile Navigation"
    >
      {NAV_ITEMS.slice(0, 5).map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex-1 flex flex-col items-center py-2 text-xs",
              active ? "text-primary-600" : "text-gray-500"
            )}
          >
            <span className="text-lg" aria-hidden="true">{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
