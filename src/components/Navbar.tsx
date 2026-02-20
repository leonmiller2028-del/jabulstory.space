"use client";

import { useState } from "react";
import Link from "next/link";

export default function Navbar() {
  const [balance] = useState(12847.56);
  const [showWallet, setShowWallet] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-surface-800/95 backdrop-blur-md border-b border-surface-700/50 h-16">
      <div className="flex items-center justify-between h-full px-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand to-accent-blue flex items-center justify-center font-black text-surface-900 text-lg group-hover:scale-110 transition-transform">
                J
              </div>
              <div className="absolute inset-0 rounded-lg bg-brand/20 blur-md group-hover:bg-brand/40 transition-colors" />
            </div>
            <span className="text-xl font-bold hidden sm:block">
              <span className="text-brand text-glow">Jabul</span>
              <span className="text-white">Story</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1 ml-4">
            <NavLink href="/" label="Casino" icon="🎰" />
            <NavLink href="/games/crash" label="Crash" icon="🚀" />
            <NavLink href="/games/dice" label="Dice" icon="🎲" />
            <NavLink href="/games/mines" label="Mines" icon="💣" />
            <NavLink href="/games/slots" label="Slots" icon="🎰" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setShowWallet(!showWallet)}
              className="flex items-center gap-2 bg-surface-700 hover:bg-surface-600 rounded-lg px-3 py-2 transition-all group"
            >
              <div className="w-5 h-5 rounded-full bg-gradient-to-r from-brand to-brand-light flex items-center justify-center text-[10px] font-bold text-surface-900">
                J
              </div>
              <span className="font-semibold text-sm">
                {balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
              <svg
                className={`w-3 h-3 transition-transform ${showWallet ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {showWallet && (
              <div className="absolute right-0 top-12 w-64 bg-surface-700 rounded-xl border border-surface-600/50 shadow-2xl p-4 animate-slide-down">
                <div className="text-xs text-surface-500 mb-1">
                  Total Balance
                </div>
                <div className="text-2xl font-bold text-brand text-glow mb-3">
                  {balance.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}{" "}
                  <span className="text-sm">JABUL</span>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 bg-brand hover:bg-brand-dark text-surface-900 font-bold py-2 rounded-lg text-sm transition-colors">
                    Deposit
                  </button>
                  <button className="flex-1 bg-surface-600 hover:bg-surface-500 text-white font-bold py-2 rounded-lg text-sm transition-colors">
                    Withdraw
                  </button>
                </div>
              </div>
            )}
          </div>

          <button className="bg-brand hover:bg-brand-dark text-surface-900 font-bold px-4 py-2 rounded-lg text-sm transition-all hover:shadow-lg hover:shadow-brand/20 active:scale-95">
            Wallet
          </button>

          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-xs font-bold cursor-pointer hover:scale-110 transition-transform">
            JS
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-surface-500 hover:text-white hover:bg-surface-700/50 transition-all"
    >
      <span className="text-base">{icon}</span>
      {label}
    </Link>
  );
}
