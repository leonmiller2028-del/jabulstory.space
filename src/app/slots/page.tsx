"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { useGame } from "@/context/GameContext";
import BetInput from "@/components/BetInput";
import { cn, formatNumber } from "@/lib/utils";

const SYMBOLS = ["🍒", "🍋", "🍊", "🍉", "⭐", "💎", "7️⃣", "🔔"];
const REEL_SIZE = 3;
const REELS = 5;

const PAYOUTS: Record<string, number> = {
  "7️⃣": 50,
  "💎": 25,
  "⭐": 15,
  "🔔": 10,
  "🍉": 5,
  "🍊": 3,
  "🍋": 2,
  "🍒": 1.5,
};

function randomSymbol(): string {
  const weights = [25, 20, 18, 15, 10, 6, 4, 2];
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < SYMBOLS.length; i++) {
    r -= weights[i];
    if (r <= 0) return SYMBOLS[i];
  }
  return SYMBOLS[0];
}

function generateReel(): string[] {
  return Array.from({ length: REEL_SIZE }, () => randomSymbol());
}

export default function SlotsPage() {
  const { balance, addBalance, subtractBalance, addBet } = useGame();
  const [betAmount, setBetAmount] = useState(100);
  const [reels, setReels] = useState<string[][]>(Array.from({ length: REELS }, () => generateReel()));
  const [spinning, setSpinning] = useState(false);
  const [spinningReels, setSpinningReels] = useState<boolean[]>(Array(REELS).fill(false));
  const [result, setResult] = useState<{ multiplier: number; profit: number; matches: string } | null>(null);
  const [history, setHistory] = useState<{ multiplier: number; won: boolean }[]>([]);
  const intervalRefs = useRef<(NodeJS.Timeout | null)[]>(Array(REELS).fill(null));

  const checkWin = useCallback((finalReels: string[][]) => {
    const middleRow = finalReels.map((reel) => reel[1]);

    let maxPayout = 0;
    let matchSymbol = "";

    for (const symbol of SYMBOLS) {
      const count = middleRow.filter((s) => s === symbol).length;
      if (count >= 3) {
        const payout = PAYOUTS[symbol] * (count - 2);
        if (payout > maxPayout) {
          maxPayout = payout;
          matchSymbol = symbol;
        }
      }
    }

    return { multiplier: maxPayout, matchSymbol };
  }, []);

  const spin = useCallback(() => {
    if (betAmount > balance || betAmount <= 0 || spinning) return;

    subtractBalance(betAmount);
    setSpinning(true);
    setResult(null);
    setSpinningReels(Array(REELS).fill(true));

    const finalReels: string[][] = Array.from({ length: REELS }, () => generateReel());

    for (let i = 0; i < REELS; i++) {
      intervalRefs.current[i] = setInterval(() => {
        setReels((prev) => {
          const next = [...prev];
          next[i] = generateReel();
          return next;
        });
      }, 80);
    }

    for (let i = 0; i < REELS; i++) {
      setTimeout(() => {
        if (intervalRefs.current[i]) {
          clearInterval(intervalRefs.current[i]!);
          intervalRefs.current[i] = null;
        }
        setReels((prev) => {
          const next = [...prev];
          next[i] = finalReels[i];
          return next;
        });
        setSpinningReels((prev) => {
          const next = [...prev];
          next[i] = false;
          return next;
        });

        if (i === REELS - 1) {
          setTimeout(() => {
            const { multiplier, matchSymbol } = checkWin(finalReels);
            const profit = multiplier > 0 ? betAmount * multiplier - betAmount : -betAmount;

            if (multiplier > 0) {
              addBalance(betAmount * multiplier);
            }

            setResult({
              multiplier,
              profit: parseFloat(profit.toFixed(2)),
              matches: matchSymbol,
            });

            setHistory((prev) => [
              { multiplier, won: multiplier > 0 },
              ...prev,
            ].slice(0, 20));

            addBet({
              user: "You",
              game: "Slots",
              amount: betAmount,
              multiplier: multiplier || 0,
              profit: parseFloat(profit.toFixed(2)),
            });

            setSpinning(false);
          }, 300);
        }
      }, 500 + i * 400);
    }
  }, [betAmount, balance, spinning, subtractBalance, addBalance, addBet, checkWin]);

  useEffect(() => {
    return () => {
      intervalRefs.current.forEach((ref) => {
        if (ref) clearInterval(ref);
      });
    };
  }, []);

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple to-pink-600 flex items-center justify-center text-xl">
          🎰
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Slots</h1>
          <p className="text-sm text-foreground/60">Spin and match for big wins</p>
        </div>
      </div>

      {/* History */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {history.map((h, i) => (
          <div
            key={i}
            className={cn(
              "flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-bold",
              h.won ? "bg-accent/20 text-accent" : "bg-danger/20 text-danger"
            )}
          >
            {h.won ? `${h.multiplier}×` : "0×"}
          </div>
        ))}
        {history.length === 0 && (
          <div className="text-sm text-foreground/40">No spins yet...</div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Slot Machine */}
        <div className="lg:col-span-2">
          <div className="bg-surface rounded-2xl border border-border p-6 md:p-8">
            {/* Machine Frame */}
            <div className="bg-gradient-to-b from-purple/20 to-surface-dark rounded-2xl p-1 mb-6">
              <div className="bg-surface-dark rounded-xl p-4 md:p-6">
                <div className="flex gap-2 md:gap-3 justify-center">
                  {reels.map((reel, reelIdx) => (
                    <div
                      key={reelIdx}
                      className="bg-input rounded-xl border border-border overflow-hidden w-16 md:w-24"
                    >
                      {reel.map((symbol, rowIdx) => (
                        <div
                          key={rowIdx}
                          className={cn(
                            "h-16 md:h-24 flex items-center justify-center text-3xl md:text-5xl transition-all",
                            rowIdx === 1 && "bg-surface-light/30",
                            spinningReels[reelIdx] && "animate-pulse"
                          )}
                        >
                          <span className={cn(
                            spinningReels[reelIdx] && "blur-sm"
                          )}>
                            {symbol}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                {/* Win Line Indicator */}
                <div className="relative mt-1 flex justify-center">
                  <div className="flex gap-2 md:gap-3">
                    {reels.map((_, i) => (
                      <div key={i} className="w-16 md:w-24 h-0.5 bg-purple/40 rounded" />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Result */}
            {result && !spinning && (
              <div className="text-center animate-slide-in">
                {result.multiplier > 0 ? (
                  <div>
                    <div className="text-4xl mb-2">{result.matches}</div>
                    <div className="text-accent font-bold text-2xl">
                      WIN {result.multiplier}× — +{formatNumber(result.profit)} JABUL
                    </div>
                  </div>
                ) : (
                  <div className="text-foreground/50 font-semibold">No match. Try again!</div>
                )}
              </div>
            )}

            {/* Paytable */}
            <div className="mt-6 grid grid-cols-4 gap-2">
              {SYMBOLS.map((symbol) => (
                <div key={symbol} className="bg-input rounded-lg p-2 text-center">
                  <div className="text-2xl mb-1">{symbol}</div>
                  <div className="text-xs text-foreground/50">{PAYOUTS[symbol]}×</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bet Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-surface rounded-2xl p-4 border border-border space-y-4">
            <BetInput betAmount={betAmount} setBetAmount={setBetAmount} disabled={spinning} />

            <button
              onClick={spin}
              disabled={spinning || betAmount > balance || betAmount <= 0}
              className="w-full bg-purple hover:bg-purple/80 text-white font-bold py-3 rounded-xl transition-all hover:scale-[1.02] disabled:opacity-50"
            >
              {spinning ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin">🎰</span> Spinning...
                </span>
              ) : (
                "Spin"
              )}
            </button>

            <div className="text-xs text-foreground/40 text-center">
              Match 3+ symbols on the middle line to win
            </div>
          </div>

          {/* Jackpot Display */}
          <div className="bg-gradient-to-br from-purple/20 to-pink-600/20 rounded-2xl p-4 border border-purple/30">
            <div className="text-xs text-foreground/50 font-semibold uppercase tracking-wider mb-2">
              Jackpot Pool
            </div>
            <div className="text-3xl font-bold text-purple animate-neon-pulse" style={{ textShadow: "0 0 20px rgba(153, 69, 255, 0.5)" }}>
              {formatNumber(247893)}
            </div>
            <div className="text-xs text-foreground/40 mt-1">JABUL Tokens</div>
          </div>
        </div>
      </div>
    </div>
  );
}
