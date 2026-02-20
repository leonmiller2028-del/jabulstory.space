"use client";

import { useState } from "react";
import Link from "next/link";

const menuItems = [
  { icon: "🏠", label: "Home", href: "/" },
  { icon: "🚀", label: "Crash", href: "/games/crash", hot: true },
  { icon: "🎲", label: "Dice", href: "/games/dice" },
  { icon: "💣", label: "Mines", href: "/games/mines" },
  { icon: "🎰", label: "Slots", href: "/games/slots" },
  { icon: "📊", label: "Plinko", href: "#" },
  { icon: "🎯", label: "Limbo", href: "#" },
  { icon: "🎡", label: "Wheel", href: "#" },
];

const promos = [
  { icon: "🎁", label: "Rewards", badge: "NEW" },
  { icon: "🏆", label: "VIP Club" },
  { icon: "📢", label: "Promotions", badge: "3" },
  { icon: "🎪", label: "Challenges" },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`fixed left-0 top-16 bottom-0 z-40 bg-surface-800/80 backdrop-blur-sm border-r border-surface-700/30 transition-all duration-300 ${
        collapsed ? "w-16" : "w-56"
      } hidden lg:block`}
    >
      <div className="flex flex-col h-full">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center h-10 hover:bg-surface-700/50 transition-colors text-surface-500 hover:text-white"
        >
          <svg
            className={`w-4 h-4 transition-transform ${collapsed ? "rotate-180" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
            />
          </svg>
        </button>

        <div className="flex-1 overflow-y-auto px-2 py-2">
          <div className="mb-4">
            {!collapsed && (
              <div className="text-[10px] uppercase tracking-wider text-surface-500 font-semibold px-2 mb-2">
                Games
              </div>
            )}
            {menuItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center gap-3 px-2 py-2 rounded-lg text-sm text-surface-500 hover:text-white hover:bg-surface-700/50 transition-all group relative"
              >
                <span className="text-lg group-hover:scale-110 transition-transform">
                  {item.icon}
                </span>
                {!collapsed && (
                  <>
                    <span className="font-medium">{item.label}</span>
                    {item.hot && (
                      <span className="ml-auto text-[9px] font-bold bg-accent-red/20 text-accent-red px-1.5 py-0.5 rounded-full animate-pulse">
                        HOT
                      </span>
                    )}
                  </>
                )}
              </Link>
            ))}
          </div>

          <div className="neon-line my-4 opacity-30" />

          <div>
            {!collapsed && (
              <div className="text-[10px] uppercase tracking-wider text-surface-500 font-semibold px-2 mb-2">
                Extras
              </div>
            )}
            {promos.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 px-2 py-2 rounded-lg text-sm text-surface-500 hover:text-white hover:bg-surface-700/50 transition-all cursor-pointer group"
              >
                <span className="text-lg group-hover:scale-110 transition-transform">
                  {item.icon}
                </span>
                {!collapsed && (
                  <>
                    <span className="font-medium">{item.label}</span>
                    {item.badge && (
                      <span className="ml-auto text-[9px] font-bold bg-brand/20 text-brand px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {!collapsed && (
          <div className="p-3 border-t border-surface-700/30">
            <div className="bg-gradient-to-r from-brand/10 to-accent-blue/10 rounded-xl p-3 border border-brand/20">
              <div className="text-xs font-bold text-brand mb-1">
                VIP Level 7
              </div>
              <div className="w-full bg-surface-900/50 rounded-full h-1.5 mb-1">
                <div
                  className="bg-gradient-to-r from-brand to-accent-blue h-1.5 rounded-full"
                  style={{ width: "67%" }}
                />
              </div>
              <div className="text-[10px] text-surface-500">
                2,340 / 3,500 XP
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
