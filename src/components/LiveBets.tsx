"use client";
import { useGame } from "@/context/GameContext";
import { formatNumber, cn } from "@/lib/utils";

export default function LiveBets() {
  const { liveBets } = useGame();

  return (
    <div className="bg-surface rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-border flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        <span className="text-sm font-semibold text-white">Live Bets</span>
        <span className="text-xs text-foreground/50 ml-auto">All Games</span>
      </div>
      <div className="overflow-hidden max-h-[400px]">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-foreground/50 border-b border-border">
              <th className="text-left px-4 py-2 font-medium">Player</th>
              <th className="text-left px-2 py-2 font-medium">Game</th>
              <th className="text-right px-2 py-2 font-medium">Bet</th>
              <th className="text-right px-2 py-2 font-medium">Multi</th>
              <th className="text-right px-4 py-2 font-medium">Profit</th>
            </tr>
          </thead>
          <tbody>
            {liveBets.slice(0, 20).map((bet, i) => (
              <tr
                key={bet.id}
                className={cn(
                  "border-b border-border/30 hover:bg-surface-light/30 transition-colors",
                  i === 0 && "animate-slide-in"
                )}
              >
                <td className="px-4 py-2 text-white font-medium truncate max-w-[100px]">
                  {bet.user}
                </td>
                <td className="px-2 py-2">
                  <span className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] font-semibold",
                    bet.game === "Crash" && "bg-accent/20 text-accent",
                    bet.game === "Dice" && "bg-primary/20 text-primary",
                    bet.game === "Mines" && "bg-warning/20 text-warning",
                    bet.game === "Slots" && "bg-purple/20 text-purple"
                  )}>
                    {bet.game}
                  </span>
                </td>
                <td className="px-2 py-2 text-right text-foreground">
                  {formatNumber(bet.amount)}
                </td>
                <td className="px-2 py-2 text-right text-white font-mono">
                  {bet.multiplier > 0 ? `${bet.multiplier}x` : "-"}
                </td>
                <td className={cn(
                  "px-4 py-2 text-right font-semibold",
                  bet.profit > 0 ? "text-accent" : "text-danger"
                )}>
                  {bet.profit > 0 ? "+" : ""}{formatNumber(bet.profit)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
