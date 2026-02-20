"use client";
import { useGame } from "@/context/GameContext";
import { formatNumber } from "@/lib/utils";

interface BetInputProps {
  betAmount: number;
  setBetAmount: (amount: number) => void;
  disabled?: boolean;
}

export default function BetInput({ betAmount, setBetAmount, disabled }: BetInputProps) {
  const { balance } = useGame();

  return (
    <div>
      <label className="text-xs text-foreground/60 font-semibold uppercase tracking-wider mb-1.5 block">
        Bet Amount
      </label>
      <div className="bg-input rounded-lg border border-border overflow-hidden flex">
        <div className="flex items-center px-3">
          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-gold to-warning flex items-center justify-center text-[8px] font-bold text-black">
            J
          </div>
        </div>
        <input
          type="number"
          value={betAmount}
          onChange={(e) => setBetAmount(Math.max(0, parseFloat(e.target.value) || 0))}
          disabled={disabled}
          className="flex-1 bg-transparent py-2.5 text-white text-sm font-semibold outline-none disabled:opacity-50"
          min={0}
          step={0.01}
        />
        <div className="flex items-center gap-1 px-2">
          <button
            onClick={() => setBetAmount(parseFloat((betAmount / 2).toFixed(2)))}
            disabled={disabled}
            className="px-2 py-1 text-xs font-semibold text-foreground hover:text-white bg-surface-light rounded transition-colors disabled:opacity-50"
          >
            ½
          </button>
          <button
            onClick={() => setBetAmount(parseFloat(Math.min(betAmount * 2, balance).toFixed(2)))}
            disabled={disabled}
            className="px-2 py-1 text-xs font-semibold text-foreground hover:text-white bg-surface-light rounded transition-colors disabled:opacity-50"
          >
            2×
          </button>
          <button
            onClick={() => setBetAmount(balance)}
            disabled={disabled}
            className="px-2 py-1 text-xs font-semibold text-foreground hover:text-white bg-surface-light rounded transition-colors disabled:opacity-50"
          >
            Max
          </button>
        </div>
      </div>
      <div className="text-xs text-foreground/40 mt-1">
        Balance: {formatNumber(balance)} JABUL
      </div>
    </div>
  );
}
