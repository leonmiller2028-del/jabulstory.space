"use client";

import { useState, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import ChatBox from "@/components/ChatBox";
import ParticleBackground from "@/components/ParticleBackground";

export default function DicePage() {
  const [target, setTarget] = useState(50);
  const [rollOver, setRollOver] = useState(true);
  const [betAmount, setBetAmount] = useState("100");
  const [result, setResult] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [won, setWon] = useState<boolean | null>(null);
  const [history, setHistory] = useState<
    { result: number; won: boolean; multiplier: number }[]
  >([]);

  const winChance = rollOver ? 100 - target : target;
  const multiplier = parseFloat((99 / winChance).toFixed(4));
  const potentialProfit = parseFloat(
    (parseFloat(betAmount) * multiplier - parseFloat(betAmount)).toFixed(2)
  );

  const roll = useCallback(() => {
    if (isRolling) return;
    setIsRolling(true);
    setResult(null);
    setWon(null);

    let ticks = 0;
    const maxTicks = 20;
    const interval = setInterval(() => {
      setResult(parseFloat((Math.random() * 100).toFixed(2)));
      ticks++;
      if (ticks >= maxTicks) {
        clearInterval(interval);
        const finalResult = parseFloat((Math.random() * 100).toFixed(2));
        setResult(finalResult);
        const didWin = rollOver
          ? finalResult > target
          : finalResult < target;
        setWon(didWin);
        setHistory((prev) =>
          [{ result: finalResult, won: didWin, multiplier }, ...prev].slice(
            0,
            20
          )
        );
        setIsRolling(false);
      }
    }, 50);
  }, [isRolling, target, rollOver, multiplier]);

  return (
    <div className="min-h-screen bg-surface-900 relative">
      <ParticleBackground />
      <Navbar />
      <Sidebar />
      <ChatBox />

      <main className="pt-16 lg:pl-56 xl:pr-72 relative z-10">
        <div className="p-4 md:p-6 max-w-4xl mx-auto">
          <div className="flex items-center gap-2 text-xs text-surface-500 mb-4">
            <a href="/" className="hover:text-white transition-colors">
              Casino
            </a>
            <span>/</span>
            <span className="text-white">Dice</span>
          </div>

          {/* History */}
          <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
            {history.map((h, i) => (
              <span
                key={i}
                className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap flex-shrink-0 ${
                  h.won
                    ? "bg-brand/20 text-brand"
                    : "bg-accent-red/20 text-accent-red"
                }`}
              >
                {h.result.toFixed(2)}
              </span>
            ))}
          </div>

          <div className="bg-surface-800 rounded-xl border border-surface-700/30 p-6">
            {/* Result Display */}
            <div className="text-center mb-8">
              <div
                className={`text-7xl md:text-9xl font-black tabular-nums transition-all duration-200 ${
                  won === true
                    ? "text-brand text-glow"
                    : won === false
                      ? "text-accent-red text-glow-red"
                      : "text-white"
                } ${isRolling ? "animate-pulse scale-95" : ""}`}
              >
                {result !== null ? result.toFixed(2) : "??"}
              </div>
              {won !== null && (
                <div
                  className={`text-lg font-bold mt-2 animate-slide-up ${
                    won ? "text-brand" : "text-accent-red"
                  }`}
                >
                  {won ? `WON +${potentialProfit.toFixed(2)} JABUL! 🎉` : "LOST 😭"}
                </div>
              )}
            </div>

            {/* Slider */}
            <div className="relative mb-8">
              <div className="relative h-3 rounded-full overflow-hidden bg-surface-900">
                <div
                  className={`absolute h-full rounded-full transition-all ${
                    rollOver
                      ? "bg-accent-red left-0"
                      : "bg-brand left-0"
                  }`}
                  style={{ width: `${target}%` }}
                />
                <div
                  className={`absolute h-full rounded-full transition-all ${
                    rollOver
                      ? "bg-brand right-0"
                      : "bg-accent-red right-0"
                  }`}
                  style={{ width: `${100 - target}%` }}
                />
              </div>
              <input
                type="range"
                min={2}
                max={98}
                value={target}
                onChange={(e) => setTarget(parseInt(e.target.value))}
                className="absolute inset-0 w-full h-3 opacity-0 cursor-pointer"
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white shadow-xl border-2 border-surface-700 pointer-events-none transition-all"
                style={{ left: `calc(${target}% - 12px)` }}
              />

              {result !== null && (
                <div
                  className="absolute -top-6 transition-all duration-300"
                  style={{
                    left: `calc(${Math.min(result, 100)}% - 12px)`,
                  }}
                >
                  <div
                    className={`text-xs font-bold px-2 py-0.5 rounded ${
                      won ? "bg-brand text-surface-900" : "bg-accent-red text-white"
                    }`}
                  >
                    {result.toFixed(2)}
                  </div>
                </div>
              )}
            </div>

            {/* Controls Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-surface-500 font-semibold mb-1 block">
                  {rollOver ? "Roll Over" : "Roll Under"}
                </label>
                <div className="flex items-center bg-surface-900/50 rounded-lg border border-surface-700/30 px-3 py-2.5">
                  <span className="font-mono text-sm font-bold text-white">
                    {target.toFixed(2)}
                  </span>
                  <button
                    onClick={() => setRollOver(!rollOver)}
                    className="ml-auto text-surface-500 hover:text-brand transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                      />
                    </svg>
                  </button>
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-surface-500 font-semibold mb-1 block">
                  Multiplier
                </label>
                <div className="bg-surface-900/50 rounded-lg border border-surface-700/30 px-3 py-2.5">
                  <span className="font-mono text-sm font-bold text-brand">
                    {multiplier.toFixed(4)}x
                  </span>
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-surface-500 font-semibold mb-1 block">
                  Win Chance
                </label>
                <div className="bg-surface-900/50 rounded-lg border border-surface-700/30 px-3 py-2.5">
                  <span className="font-mono text-sm font-bold text-white">
                    {winChance.toFixed(2)}%
                  </span>
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-surface-500 font-semibold mb-1 block">
                  Profit on Win
                </label>
                <div className="bg-surface-900/50 rounded-lg border border-surface-700/30 px-3 py-2.5">
                  <span className="font-mono text-sm font-bold text-brand">
                    +{potentialProfit.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Bet */}
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-[10px] uppercase tracking-wider text-surface-500 font-semibold mb-1 block">
                  Bet Amount
                </label>
                <div className="flex items-center bg-surface-900/50 rounded-lg border border-surface-700/30 focus-within:border-brand/30">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-r from-brand to-brand-light flex items-center justify-center text-[8px] font-bold text-surface-900 mx-2">
                    J
                  </div>
                  <input
                    type="number"
                    value={betAmount}
                    onChange={(e) => setBetAmount(e.target.value)}
                    className="flex-1 bg-transparent text-white font-mono text-sm py-2.5 outline-none"
                  />
                  <div className="flex gap-1 pr-2">
                    <button
                      onClick={() =>
                        setBetAmount((prev) =>
                          (parseFloat(prev) / 2).toFixed(2)
                        )
                      }
                      className="text-[10px] font-bold text-surface-500 hover:text-white bg-surface-700 px-2 py-1 rounded"
                    >
                      ½
                    </button>
                    <button
                      onClick={() =>
                        setBetAmount((prev) =>
                          (parseFloat(prev) * 2).toFixed(2)
                        )
                      }
                      className="text-[10px] font-bold text-surface-500 hover:text-white bg-surface-700 px-2 py-1 rounded"
                    >
                      2x
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex items-end">
                <button
                  onClick={roll}
                  disabled={isRolling}
                  className={`px-8 py-2.5 rounded-xl font-black text-sm transition-all active:scale-95 ${
                    isRolling
                      ? "bg-surface-600 text-surface-500 cursor-not-allowed"
                      : "bg-brand hover:bg-brand-dark text-surface-900 hover:shadow-lg hover:shadow-brand/30 animate-pulse-glow"
                  }`}
                >
                  {isRolling ? "ROLLING..." : "ROLL 🎲"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
