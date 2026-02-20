"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const games = [
  {
    name: "Crash",
    href: "/crash",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    color: "text-accent",
  },
  {
    name: "Dice",
    href: "/dice",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="8" cy="8" r="1.5" />
        <circle cx="16" cy="8" r="1.5" />
        <circle cx="12" cy="12" r="1.5" />
        <circle cx="8" cy="16" r="1.5" />
        <circle cx="16" cy="16" r="1.5" />
      </svg>
    ),
    color: "text-primary",
  },
  {
    name: "Mines",
    href: "/mines",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" strokeWidth="2" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v2m0 14v2m9-9h-2M5 12H3m14.5-6.5l-1.4 1.4M7.9 16.1l-1.4 1.4m0-11l1.4 1.4m8.2 8.2l1.4 1.4" />
      </svg>
    ),
    color: "text-warning",
  },
  {
    name: "Slots",
    href: "/slots",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="2" y="4" width="20" height="16" rx="2" strokeWidth="2" />
        <path strokeLinecap="round" strokeWidth={2} d="M8 4v16m8-16v16" />
      </svg>
    ),
    color: "text-purple",
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-16 md:w-60 bg-sidebar border-r border-border z-40 flex flex-col transition-all overflow-y-auto">
      <div className="p-2 md:p-4 flex-1">
        <div className="hidden md:block text-xs font-semibold text-foreground/50 uppercase tracking-wider mb-3 px-3">
          Casino
        </div>
        <div className="space-y-1">
          {games.map((game) => {
            const active = pathname === game.href;
            return (
              <Link
                key={game.name}
                href={game.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group",
                  active
                    ? "bg-surface-light text-white"
                    : "text-foreground hover:bg-surface hover:text-white"
                )}
              >
                <span className={cn(game.color, "group-hover:scale-110 transition-transform flex-shrink-0")}>
                  {game.icon}
                </span>
                <span className="hidden md:block font-medium text-sm">{game.name}</span>
                {active && (
                  <div className="hidden md:block ml-auto w-1.5 h-1.5 rounded-full bg-accent" />
                )}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:block mt-8">
          <div className="text-xs font-semibold text-foreground/50 uppercase tracking-wider mb-3 px-3">
            Quick Links
          </div>
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-surface hover:text-white transition-all"
          >
            <svg className="w-5 h-5 text-foreground/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
            </svg>
            <span className="font-medium text-sm">Home</span>
          </Link>
        </div>
      </div>

      <div className="hidden md:block p-4 border-t border-border">
        <div className="bg-gradient-to-r from-accent/10 to-primary/10 rounded-xl p-3">
          <div className="text-xs text-foreground/60 mb-1">Powered by</div>
          <div className="text-sm font-bold text-white">Jabul Network</div>
        </div>
      </div>
    </aside>
  );
}
