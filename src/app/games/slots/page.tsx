"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import ChatBox from "@/components/ChatBox";
import ParticleBackground from "@/components/ParticleBackground";

const SYMBOLS = ["🚀", "💎", "🔥", "⭐", "🍀", "💰", "🎯", "👑"];
const SYMBOL_VALUES: Record<string, number> = {
  "👑": 50,
  "💎": 25,
  "🚀": 15,
  "💰": 10,
  "🔥": 8,
  "⭐": 5,
  "🍀": 3,
  "🎯": 2,
};

const ROWS = 3;
const COLS = 5;

export default function SlotsPage() {
  const [betAmount, setBetAmount] = useState("100");
  const [grid, setGrid] = useState<string[][]>(() =>
    Array.from({ length: ROWS }, () =>
      Array.from(
        { length: COLS },
        () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
      )
    )
  );
  const [spinning, setSpinning] = useState(false);
  const [winAmount, setWinAmount] = useState<number | null>(null);
  const [winLines, setWinLines] = useState<number[]>([]);
  const [totalWon, setTotalWon] = useState(0);
  const [history, setHistory] = useState<
    { won: boolean; amount: number; multiplier: number }[]
  >([]);
  const [displayGrid, setDisplayGrid] = useState<string[][]>(grid);
  const spinIntervals = useRef<NodeJS.Timeout[]>([]);

  useEffect(() => {
    return () => {
      spinIntervals.current.forEach(clearInterval);
    };
  }, []);

  const checkWins = useCallback(
    (finalGrid: string[][]) => {
      let total = 0;
      const lines: number[] = [];
      const bet = parseFloat(betAmount);

      for (let row = 0; row < ROWS; row++) {
        const first = finalGrid[row][0];
        let count = 1;
        for (let col = 1; col < COLS; col++) {
          if (finalGrid[row][col] === first) count++;
          else break;
        }
        if (count >= 3) {
          const symbolValue = SYMBOL_VALUES[first] || 2;
          const lineWin =
            bet * (symbolValue * (count - 2)) * 0.1;
          total += lineWin;
          lines.push(row);
        }
      }

      for (let col = 0; col < COLS; col++) {
        const first = finalGrid[0][col];
        if (finalGrid[1][col] === first && finalGrid[2][col] === first) {
          const symbolValue = SYMBOL_VALUES[first] || 2;
          total += bet * symbolValue * 0.2;
        }
      }

      if (
        finalGrid[0][0] === finalGrid[1][1] &&
        finalGrid[1][1] === finalGrid[2][2]
      ) {
        const symbolValue = SYMBOL_VALUES[finalGrid[1][1]] || 2;
        total += bet * symbolValue * 0.15;
      }
      if (
        finalGrid[0][4] === finalGrid[1][3] &&
        finalGrid[1][3] === finalGrid[2][2]
      ) {
        const symbolValue = SYMBOL_VALUES[finalGrid[1][3]] || 2;
        total += bet * symbolValue * 0.15;
      }

      return { total: parseFloat(total.toFixed(2)), lines };
    },
    [betAmount]
  );

  const spin = useCallback(() => {
    if (spinning) return;
    setSpinning(true);
    setWinAmount(null);
    setWinLines([]);

    const finalGrid = Array.from({ length: ROWS }, () =>
      Array.from(
        { length: COLS },
        () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
      )
    );

    spinIntervals.current.forEach(clearInterval);
    spinIntervals.current = [];

    for (let col = 0; col < COLS; col++) {
      const interval = setInterval(() => {
        setDisplayGrid((prev) => {
          const newGrid = prev.map((row) => [...row]);
          for (let row = 0; row < ROWS; row++) {
            newGrid[row][col] =
              SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
          }
          return newGrid;
        });
      }, 50);
      spinIntervals.current.push(interval);

      setTimeout(
        () => {
          clearInterval(interval);
          setDisplayGrid((prev) => {
            const newGrid = prev.map((row) => [...row]);
            for (let row = 0; row < ROWS; row++) {
              newGrid[row][col] = finalGrid[row][col];
            }
            return newGrid;
          });

          if (col === COLS - 1) {
            setTimeout(() => {
              setGrid(finalGrid);
              setDisplayGrid(finalGrid);
              const { total, lines } = checkWins(finalGrid);
              const multiplier =
                total > 0 ? parseFloat((total / parseFloat(betAmount)).toFixed(2)) : 0;
              setWinAmount(total);
              setWinLines(lines);
              if (total > 0) setTotalWon((prev) => prev + total);
              setHistory((prev) =>
                [
                  { won: total > 0, amount: total, multiplier },
                  ...prev,
                ].slice(0, 20)
              );
              setSpinning(false);
            }, 200);
          }
        },
        500 + col * 300
      );
    }
  }, [spinning, checkWins, betAmount]);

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
            <span className="text-white">Slots</span>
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
                {h.won ? `+${h.amount.toFixed(0)}` : "0"}
              </span>
            ))}
          </div>

          <div className="bg-surface-800 rounded-xl border border-surface-700/30 overflow-hidden">
            {/* Slot Header */}
            <div className="bg-gradient-to-r from-accent-purple/20 via-accent-pink/10 to-accent-blue/20 p-4 text-center border-b border-surface-700/30">
              <h2 className="text-2xl font-black">
                <span className="text-brand text-glow">JABUL</span> SLOTS
              </h2>
              <p className="text-surface-500 text-xs">
                Match symbols to win big!
              </p>
            </div>

            {/* Slot Grid */}
            <div className="p-4 md:p-8">
              <div className="relative bg-surface-900/50 rounded-xl p-4 border border-surface-700/30 max-w-lg mx-auto">
                {winAmount !== null && winAmount > 0 && (
                  <div className="absolute inset-0 rounded-xl border-2 border-brand animate-pulse-glow z-10 pointer-events-none" />
                )}

                <div className="grid grid-rows-3 gap-2">
                  {displayGrid.map((row, ri) => (
                    <div
                      key={ri}
                      className={`grid grid-cols-5 gap-2 ${
                        winLines.includes(ri)
                          ? "bg-brand/10 rounded-lg"
                          : ""
                      }`}
                    >
                      {row.map((symbol, ci) => (
                        <div
                          key={`${ri}-${ci}`}
                          className={`aspect-square rounded-xl flex items-center justify-center text-3xl md:text-4xl transition-all ${
                            spinning
                              ? "bg-surface-700/50 animate-pulse"
                              : "bg-surface-700"
                          } ${
                            winLines.includes(ri)
                              ? "ring-2 ring-brand/50 scale-105"
                              : ""
                          }`}
                        >
                          <span
                            className={
                              spinning
                                ? "blur-sm"
                                : "animate-fade-in"
                            }
                          >
                            {symbol}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                {winAmount !== null && winAmount > 0 && !spinning && (
                  <div className="absolute inset-0 flex items-center justify-center bg-surface-900/60 rounded-xl z-20 animate-fade-in">
                    <div className="text-center">
                      <div className="text-5xl mb-2">🎉</div>
                      <div className="text-4xl font-black text-brand text-glow">
                        +{winAmount.toFixed(2)}
                      </div>
                      <div className="text-brand text-sm font-bold">
                        JABUL WON!
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Paytable mini */}
              <div className="flex items-center justify-center gap-3 mt-4 flex-wrap">
                {SYMBOLS.map((s) => (
                  <div
                    key={s}
                    className="flex items-center gap-1 text-xs text-surface-500"
                  >
                    <span className="text-lg">{s}</span>
                    <span className="font-mono">{SYMBOL_VALUES[s]}x</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="border-t border-surface-700/30 p-4">
              <div className="flex flex-col sm:flex-row items-center gap-3 max-w-lg mx-auto">
                <div className="flex-1 w-full">
                  <div className="flex items-center bg-surface-900/50 rounded-lg border border-surface-700/30 focus-within:border-brand/30">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-brand to-brand-light flex items-center justify-center text-[8px] font-bold text-surface-900 mx-2">
                      J
                    </div>
                    <input
                      type="number"
                      value={betAmount}
                      onChange={(e) => setBetAmount(e.target.value)}
                      disabled={spinning}
                      className="flex-1 bg-transparent text-white font-mono text-sm py-2.5 outline-none disabled:opacity-50"
                    />
                    <div className="flex gap-1 pr-2">
                      <button
                        onClick={() =>
                          setBetAmount((prev) =>
                            (parseFloat(prev) / 2).toFixed(2)
                          )
                        }
                        disabled={spinning}
                        className="text-[10px] font-bold text-surface-500 hover:text-white bg-surface-700 px-2 py-1 rounded disabled:opacity-50"
                      >
                        ½
                      </button>
                      <button
                        onClick={() =>
                          setBetAmount((prev) =>
                            (parseFloat(prev) * 2).toFixed(2)
                          )
                        }
                        disabled={spinning}
                        className="text-[10px] font-bold text-surface-500 hover:text-white bg-surface-700 px-2 py-1 rounded disabled:opacity-50"
                      >
                        2x
                      </button>
                    </div>
                  </div>
                </div>
                <button
                  onClick={spin}
                  disabled={spinning}
                  className={`px-8 py-2.5 rounded-xl font-black text-sm transition-all active:scale-95 whitespace-nowrap ${
                    spinning
                      ? "bg-surface-600 text-surface-500 cursor-not-allowed"
                      : "bg-brand hover:bg-brand-dark text-surface-900 hover:shadow-lg hover:shadow-brand/30 animate-pulse-glow"
                  }`}
                >
                  {spinning ? "SPINNING..." : "SPIN 🎰"}
                </button>
              </div>
              <div className="text-center mt-2 text-xs text-surface-500">
                Total Won: <span className="text-brand font-bold">{totalWon.toFixed(2)} JABUL</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
