"use client";

import { useState, useEffect } from "react";

export default function StatsBar() {
  const [stats, setStats] = useState({
    totalBets: 2_847_291,
    totalWagered: 891_234_567,
    onlinePlayers: 14_892,
    biggestWin: 487_320,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setStats((prev) => ({
        totalBets: prev.totalBets + Math.floor(Math.random() * 5),
        totalWagered: prev.totalWagered + Math.floor(Math.random() * 10000),
        onlinePlayers:
          prev.onlinePlayers + Math.floor(Math.random() * 10) - 5,
        biggestWin: prev.biggestWin,
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <StatItem
        label="Total Bets"
        value={stats.totalBets.toLocaleString()}
        icon="🎯"
      />
      <StatItem
        label="Total Wagered"
        value={`${(stats.totalWagered / 1_000_000).toFixed(1)}M JABUL`}
        icon="💰"
      />
      <StatItem
        label="Online Players"
        value={stats.onlinePlayers.toLocaleString()}
        icon="👥"
        live
      />
      <StatItem
        label="Biggest Win"
        value={`${stats.biggestWin.toLocaleString()} JABUL`}
        icon="🏆"
      />
    </div>
  );
}

function StatItem({
  label,
  value,
  icon,
  live,
}: {
  label: string;
  value: string;
  icon: string;
  live?: boolean;
}) {
  return (
    <div className="bg-surface-800/50 border border-surface-700/30 rounded-xl p-3 hover:border-brand/20 transition-colors group">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">{icon}</span>
        <span className="text-[10px] uppercase tracking-wider text-surface-500 font-semibold">
          {label}
        </span>
        {live && (
          <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse ml-auto" />
        )}
      </div>
      <div className="text-sm font-bold text-white group-hover:text-brand transition-colors font-mono">
        {value}
      </div>
    </div>
  );
}
