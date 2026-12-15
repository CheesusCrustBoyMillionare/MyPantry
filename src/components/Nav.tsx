"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Three tabs: pages that belong to a tab (Scan under Pantry, Dishes under Tonight) share its highlight. */
const TABS = [
  { href: "/", label: "Tonight", icon: "🍽️", also: ["/dishes"] },
  { href: "/pantry", label: "Pantry", icon: "🥫", also: ["/scan"] },
  { href: "/shopping", label: "Shop", icon: "🛒", also: [] as string[] },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto flex max-w-xl">
        {TABS.map((tab) => {
          const active = pathname === tab.href || tab.also.includes(pathname);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-xs font-medium ${active ? "text-emerald-700" : "text-stone-500"}`}
              >
                <span aria-hidden className={`text-xl ${active ? "" : "opacity-60 grayscale"}`}>
                  {tab.icon}
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
