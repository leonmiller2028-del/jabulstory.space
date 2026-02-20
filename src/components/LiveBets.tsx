"use client";

import { useState, useEffect, useCallback } from "react";
import { LiveBet, generateRandomBet, formatNumber } from "@/lib/gameData";

export default function LiveBets() {
  const [bets, setBets] = useState<LiveBet[]>([]);
  const [tab, setTab] = useState<"all" | "high" | "lucky">("all");

  const addBet = useCallback(() => {
    const newBet = generateRandomBet();
    setBets((prev) => [newBet, ...prev].slice(0, 30));
  }, []);

  useEffect(() => {
    const initialBets = Array.from({ length: 15 }, () => generateRandomBet());
    setBets(initialBets);
  }, []);

  useEffect(() => {
    const interval = setInterval(addBet, 800 + Math.random() * 1200);
    return () => clearInterval(interval);
  }, [addBet]);

  const filteredBets =
    tab === "high"
      ? bets.filter((b) => b.betAmount > 1000)
      : tab === "lucky"
        ? bets.filter((b) => b.won && b.multiplier > 5)
        : bets;

  return (
    <div className="bg-surface-800/50 rounded-xl border border-surface-700/30 overflow-hidden">
      <div className="flex items-center gap-1 p-3 border-b border-surface-700/30">
        <TabButton
          active={tab === "all"}
          onClick={() => setTab("all")}
          label="All Bets"
        />
        <TabButton
          active={tab === "high"}
          onClick={() => setTab("high")}
          label="High Rollers"
        />
        <TabButton
          active={tab === "lucky"}
          onClick={() => setTab("lucky")}
          label="Lucky Wins"
        />
        <div className="ml-auto flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
          <span className="text-[10px] text-surface-500 font-medium">
            LIVE
          </span>
        </div>
      </div>

      <div className="overflow-hidden max-h-[400px]">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-surface-500 border-b border-surface-700/20">
              <th className="text-left py-2 px-3 font-medium">Player</th>
              <th className="text-left py-2 px-3 font-medium">Game</th>
              <th className="text-right py-2 px-3 font-medium">Bet</th>
              <th className="text-right py-2 px-3 font-medium">Multi</th>
              <th className="text-right py-2 px-3 font-medium">Payout</th>
            </tr>
          </thead>
          <tbody>
            {filteredBets.slice(0, 15).map((bet, i) => (
              <tr
                key={bet.id}
                className={`border-b border-surface-700/10 hover:bg-surface-700/20 transition-colors ${
                  i === 0 ? "animate-slide-down" : ""
                }`}
              >
                <td className="py-2 px-3">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-[8px] font-bold">
                      {bet.username[0]}
                    </div>
                    <span className="text-surface-500 hover:text-white transition-colors cursor-pointer truncate max-w-[80px]">
                      {bet.username}
                    </span>
                  </div>
                </td>
                <td className="py-2 px-3 text-surface-500">{bet.game}</td>
                <td className="py-2 px-3 text-right font-mono">
                  {formatNumber(bet.betAmount)}
                </td>
                <td className="py-2 px-3 text-right font-mono">
                  {bet.won ? (
                    <span
                      className={
                        bet.multiplier > 10
                          ? "text-accent-yellow font-bold"
                          : "text-brand"
                      }
                    >
                      {bet.multiplier}x
                    </span>
                  ) : (
                    <span className="text-accent-red">0x</span>
                  )}
                </td>
                <td className="py-2 px-3 text-right font-mono">
                  {bet.won ? (
                    <span className="text-brand">
                      +{formatNumber(bet.payout)}
                    </span>
                  ) : (
                    <span className="text-accent-red">
                      -{formatNumber(bet.betAmount)}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
        active
          ? "bg-surface-700 text-white"
          : "text-surface-500 hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}
