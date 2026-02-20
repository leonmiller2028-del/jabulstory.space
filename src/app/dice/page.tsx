"use client";
import { useState, useCallback } from "react";
import { useGame } from "@/context/GameContext";
import BetInput from "@/components/BetInput";
import { cn, formatNumber } from "@/lib/utils";

export default function DicePage() {
  const { balance, addBalance, subtractBalance, addBet } = useGame();
  const [betAmount, setBetAmount] = useState(100);
  const [target, setTarget] = useState(50);
  const [rollOver, setRollOver] = useState(true);
  const [result, setResult] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [won, setWon] = useState<boolean | null>(null);
  const [history, setHistory] = useState<{ result: number; won: boolean; multiplier: number }[]>([]);

  const winChance = rollOver ? (100 - target) : target;
  const multiplier = parseFloat((99 / winChance).toFixed(4));
  const potentialProfit = parseFloat((betAmount * multiplier - betAmount).toFixed(2));

  const roll = useCallback(() => {
    if (betAmount > balance || betAmount <= 0 || isRolling) return;

    setIsRolling(true);
    subtractBalance(betAmount);

    let ticks = 0;
    const maxTicks = 15;
    const interval = setInterval(() => {
      setResult(parseFloat((Math.random() * 100).toFixed(2)));
      ticks++;
      if (ticks >= maxTicks) {
        clearInterval(interval);
        const finalResult = parseFloat((Math.random() * 100).toFixed(2));
        setResult(finalResult);

        const didWin = rollOver ? finalResult > target : finalResult < target;
        setWon(didWin);

        if (didWin) {
          addBalance(betAmount * multiplier);
          addBet({
            user: "You",
            game: "Dice",
            amount: betAmount,
            multiplier,
            profit: potentialProfit,
          });
        } else {
          addBet({
            user: "You",
            game: "Dice",
            amount: betAmount,
            multiplier: 0,
            profit: -betAmount,
          });
        }

        setHistory((prev) => [{ result: finalResult, won: didWin, multiplier: didWin ? multiplier : 0 }, ...prev].slice(0, 20));
        setIsRolling(false);
      }
    }, 50);
  }, [betAmount, balance, isRolling, subtractBalance, addBalance, addBet, rollOver, target, multiplier, potentialProfit]);

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-xl">
          🎲
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Dice</h1>
          <p className="text-sm text-foreground/60">Roll over or under your target</p>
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
            {h.result.toFixed(2)}
          </div>
        ))}
        {history.length === 0 && (
          <div className="text-sm text-foreground/40">No rolls yet...</div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Game Area */}
        <div className="lg:col-span-2">
          <div className="bg-surface rounded-2xl border border-border p-6 md:p-8">
            {/* Result Display */}
            <div className="text-center mb-8">
              <div
                className={cn(
                  "inline-block text-7xl md:text-9xl font-bold transition-all duration-300",
                  isRolling && "animate-dice-roll",
                  won === true && "text-accent",
                  won === false && "text-danger",
                  won === null && "text-white"
                )}
                style={won !== null ? {
                  textShadow: `0 0 40px ${won ? "rgba(0,231,1,0.4)" : "rgba(243,18,96,0.4)"}`,
                } : {}}
              >
                {result !== null ? result.toFixed(2) : "00.00"}
              </div>
              {won !== null && !isRolling && (
                <div className={cn(
                  "mt-3 text-lg font-semibold animate-slide-in",
                  won ? "text-accent" : "text-danger"
                )}>
                  {won ? `+${formatNumber(potentialProfit)} JABUL` : `-${formatNumber(betAmount)} JABUL`}
                </div>
              )}
            </div>

            {/* Slider */}
            <div className="relative mb-6">
              <div className="h-3 rounded-full bg-surface-dark overflow-hidden relative">
                <div
                  className={cn(
                    "absolute inset-y-0 rounded-full transition-all",
                    rollOver ? "bg-danger/60 left-0" : "bg-accent/60 left-0"
                  )}
                  style={{ width: `${target}%` }}
                />
                <div
                  className={cn(
                    "absolute inset-y-0 rounded-full transition-all",
                    rollOver ? "bg-accent/60 right-0" : "bg-danger/60 right-0"
                  )}
                  style={{ width: `${100 - target}%`, left: `${target}%` }}
                />
                {result !== null && (
                  <div
                    className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-surface-dark shadow-lg transition-all duration-500"
                    style={{ left: `calc(${result}% - 8px)` }}
                  />
                )}
              </div>
              <input
                type="range"
                min={2}
                max={98}
                value={target}
                onChange={(e) => setTarget(parseInt(e.target.value))}
                disabled={isRolling}
                className="absolute inset-0 w-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
              <div
                className="absolute -top-8 px-2 py-1 bg-primary text-white text-xs font-bold rounded transition-all"
                style={{ left: `calc(${target}% - 16px)` }}
              >
                {target.toFixed(2)}
              </div>
            </div>

            {/* Over/Under Toggle */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={() => setRollOver(false)}
                disabled={isRolling}
                className={cn(
                  "flex-1 py-3 rounded-xl font-bold transition-all",
                  !rollOver
                    ? "bg-accent text-black"
                    : "bg-surface-light text-foreground hover:text-white"
                )}
              >
                Roll Under {target}
              </button>
              <button
                onClick={() => setRollOver(true)}
                disabled={isRolling}
                className={cn(
                  "flex-1 py-3 rounded-xl font-bold transition-all",
                  rollOver
                    ? "bg-accent text-black"
                    : "bg-surface-light text-foreground hover:text-white"
                )}
              >
                Roll Over {target}
              </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-input rounded-xl p-3 text-center">
                <div className="text-xs text-foreground/50 mb-1">Multiplier</div>
                <div className="text-white font-bold text-lg">{multiplier}×</div>
              </div>
              <div className="bg-input rounded-xl p-3 text-center">
                <div className="text-xs text-foreground/50 mb-1">Win Chance</div>
                <div className="text-primary font-bold text-lg">{winChance.toFixed(2)}%</div>
              </div>
              <div className="bg-input rounded-xl p-3 text-center">
                <div className="text-xs text-foreground/50 mb-1">Profit</div>
                <div className="text-accent font-bold text-lg">{formatNumber(potentialProfit)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bet Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-surface rounded-2xl p-4 border border-border">
            <BetInput betAmount={betAmount} setBetAmount={setBetAmount} disabled={isRolling} />
            <button
              onClick={roll}
              disabled={isRolling || betAmount > balance || betAmount <= 0}
              className="w-full mt-4 bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-xl transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
            >
              {isRolling ? "Rolling..." : "Roll Dice"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
