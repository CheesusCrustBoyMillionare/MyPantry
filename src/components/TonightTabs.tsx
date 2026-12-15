import Link from "next/link";

/** Switches between the two halves of the Tonight tab: what to cook now, and finding more dishes to like. */
export function TonightTabs({ current }: { current: "now" | "discover" }) {
  const tab = (href: string, label: string, on: boolean) => (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={`btn min-h-10 flex-1 text-sm ${on ? "bg-emerald-700 text-white" : "text-stone-600"}`}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Tonight" className="mb-4 flex gap-1 rounded-xl bg-stone-100 p-1">
      {tab("/", "Cook now", current === "now")}
      {tab("/dishes", "Find dishes to like", current === "discover")}
    </nav>
  );
}
