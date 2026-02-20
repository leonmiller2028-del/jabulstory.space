"use client";
import { useGame } from "@/context/GameContext";
import { formatNumber } from "@/lib/utils";
import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const { balance, addBalance } = useGame();
  const [showDeposit, setShowDeposit] = useState(false);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 bg-surface-dark border-b border-border flex items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent to-primary flex items-center justify-center font-bold text-white text-lg group-hover:scale-110 transition-transform">
              J
            </div>
            <span className="text-xl font-bold text-white hidden sm:block">
              Jabul<span className="text-accent">Story</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-surface rounded-lg overflow-hidden">
            <div className="px-4 py-2 flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-gradient-to-r from-gold to-warning flex items-center justify-center text-[10px] font-bold text-black">
                J
              </div>
              <span className="text-white font-semibold text-sm">
                {formatNumber(balance)}
              </span>
            </div>
            <button
              onClick={() => setShowDeposit(true)}
              className="bg-primary hover:bg-primary-hover text-white px-4 py-2 text-sm font-semibold transition-colors"
            >
              Wallet
            </button>
          </div>

          <div className="w-9 h-9 rounded-full bg-surface-light flex items-center justify-center cursor-pointer hover:bg-card-hover transition-colors">
            <svg className="w-5 h-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
        </div>
      </nav>

      {showDeposit && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowDeposit(false)}>
          <div className="bg-surface rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-4">Jabul Wallet</h2>
            <div className="bg-input rounded-xl p-4 mb-4">
              <div className="text-sm text-foreground mb-1">Current Balance</div>
              <div className="text-2xl font-bold text-white flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-gold to-warning flex items-center justify-center text-xs font-bold text-black">
                  J
                </div>
                {formatNumber(balance)} JABUL
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[1000, 5000, 10000, 50000].map((amount) => (
                <button
                  key={amount}
                  onClick={() => { addBalance(amount); }}
                  className="bg-surface-light hover:bg-card-hover text-white py-3 rounded-xl font-semibold transition-colors"
                >
                  +{formatNumber(amount)}
                </button>
              ))}
            </div>
            <p className="text-xs text-foreground/60 text-center mb-4">
              This is a demo site. Jabul tokens have no real value.
            </p>
            <button
              onClick={() => setShowDeposit(false)}
              className="w-full bg-primary hover:bg-primary-hover text-white py-3 rounded-xl font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
