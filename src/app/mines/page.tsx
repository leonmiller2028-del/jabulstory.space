"use client";
import { useState, useCallback } from "react";
import { useGame } from "@/context/GameContext";
import BetInput from "@/components/BetInput";
import { cn, formatNumber } from "@/lib/utils";

const GRID_SIZE = 25;

interface Cell {
  revealed: boolean;
  isMine: boolean;
}

function generateMines(mineCount: number): boolean[] {
  const grid = Array(GRID_SIZE).fill(false);
  let placed = 0;
  while (placed < mineCount) {
    const idx = Math.floor(Math.random() * GRID_SIZE);
    if (!grid[idx]) {
      grid[idx] = true;
      placed++;
    }
  }
  return grid;
}

export default function MinesPage() {
  const { balance, addBalance, subtractBalance, addBet } = useGame();
  const [betAmount, setBetAmount] = useState(100);
  const [mineCount, setMineCount] = useState(5);
  const [grid, setGrid] = useState<Cell[]>([]);
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gemsFound, setGemsFound] = useState(0);
  const [minesLayout, setMinesLayout] = useState<boolean[]>([]);

  const safeSpots = GRID_SIZE - mineCount;

  const currentMultiplier = useCallback(() => {
    if (gemsFound === 0) return 1;
    let mult = 1;
    for (let i = 0; i < gemsFound; i++) {
      mult *= (GRID_SIZE - mineCount - i) > 0 ? (GRID_SIZE - i) / (GRID_SIZE - mineCount - i) : 1;
    }
    return parseFloat((mult * 0.97).toFixed(2));
  }, [gemsFound, mineCount]);

  const startGame = () => {
    if (betAmount > balance || betAmount <= 0) return;
    subtractBalance(betAmount);
    const mines = generateMines(mineCount);
    setMinesLayout(mines);
    setGrid(Array(GRID_SIZE).fill(null).map(() => ({ revealed: false, isMine: false })));
    setPlaying(true);
    setGameOver(false);
    setGemsFound(0);
  };

  const revealCell = (index: number) => {
    if (!playing || gameOver || grid[index].revealed) return;

    const newGrid = [...grid];
    newGrid[index] = { ...newGrid[index], revealed: true, isMine: minesLayout[index] };
    setGrid(newGrid);

    if (minesLayout[index]) {
      setGameOver(true);
      setPlaying(false);
      const revealedAll = newGrid.map((cell, i) => ({
        ...cell,
        revealed: true,
        isMine: minesLayout[i],
      }));
      setGrid(revealedAll);
      addBet({
        user: "You",
        game: "Mines",
        amount: betAmount,
        multiplier: 0,
        profit: -betAmount,
      });
    } else {
      const newGems = gemsFound + 1;
      setGemsFound(newGems);

      if (newGems >= safeSpots) {
        const mult = currentMultiplier();
        const winnings = betAmount * mult;
        addBalance(winnings);
        setGameOver(true);
        setPlaying(false);
        addBet({
          user: "You",
          game: "Mines",
          amount: betAmount,
          multiplier: mult,
          profit: parseFloat((winnings - betAmount).toFixed(2)),
        });
      }
    }
  };

  const cashOut = () => {
    if (!playing || gameOver || gemsFound === 0) return;
    const mult = currentMultiplier();
    const winnings = betAmount * mult;
    addBalance(winnings);
    setPlaying(false);
    setGameOver(true);
    const revealedAll = grid.map((cell, i) => ({
      ...cell,
      revealed: true,
      isMine: minesLayout[i],
    }));
    setGrid(revealedAll);
    addBet({
      user: "You",
      game: "Mines",
      amount: betAmount,
      multiplier: mult,
      profit: parseFloat((winnings - betAmount).toFixed(2)),
    });
  };

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-warning to-orange-600 flex items-center justify-center text-xl">
          💎
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Mines</h1>
          <p className="text-sm text-foreground/60">Find gems, avoid mines</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Game Area */}
        <div className="lg:col-span-2">
          <div className="bg-surface rounded-2xl border border-border p-4 md:p-6">
            {!playing && !gameOver && (
              <div className="aspect-square max-w-[500px] mx-auto grid grid-cols-5 gap-2">
                {Array(GRID_SIZE).fill(null).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-surface-light border border-border flex items-center justify-center aspect-square cursor-not-allowed opacity-50"
                  >
                    <span className="text-foreground/30 text-2xl">?</span>
                  </div>
                ))}
              </div>
            )}

            {(playing || gameOver) && (
              <div className="aspect-square max-w-[500px] mx-auto grid grid-cols-5 gap-2">
                {grid.map((cell, i) => (
                  <button
                    key={i}
                    onClick={() => revealCell(i)}
                    disabled={!playing || cell.revealed}
                    className={cn(
                      "rounded-xl border flex items-center justify-center aspect-square transition-all duration-200 text-2xl md:text-3xl",
                      !cell.revealed && playing && "bg-surface-light border-border hover:bg-card-hover hover:scale-105 hover:border-primary/50 cursor-pointer",
                      !cell.revealed && !playing && "bg-surface-light border-border opacity-50",
                      cell.revealed && !cell.isMine && "bg-accent/20 border-accent/30 scale-95",
                      cell.revealed && cell.isMine && "bg-danger/20 border-danger/30 animate-shake"
                    )}
                  >
                    {cell.revealed && (
                      cell.isMine ? "💣" : "💎"
                    )}
                    {!cell.revealed && (
                      <span className="text-foreground/20">?</span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Current Multiplier */}
            {playing && gemsFound > 0 && (
              <div className="mt-4 text-center">
                <span className="text-foreground/60 text-sm">Current: </span>
                <span className="text-accent font-bold text-2xl animate-neon-pulse">
                  {currentMultiplier()}×
                </span>
                <span className="text-foreground/60 text-sm ml-2">
                  ({formatNumber(betAmount * currentMultiplier())} JABUL)
                </span>
              </div>
            )}

            {gameOver && !playing && (
              <div className="mt-4 text-center">
                {grid.some((c) => c.revealed && c.isMine) ? (
                  <div className="text-danger font-bold text-xl">
                    Hit a mine! -{formatNumber(betAmount)} JABUL
                  </div>
                ) : (
                  <div className="text-accent font-bold text-xl">
                    Cashed out at {currentMultiplier()}× - +{formatNumber(betAmount * currentMultiplier() - betAmount)} JABUL
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bet Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-surface rounded-2xl p-4 border border-border space-y-4">
            <BetInput betAmount={betAmount} setBetAmount={setBetAmount} disabled={playing} />

            <div>
              <label className="text-xs text-foreground/60 font-semibold uppercase tracking-wider mb-1.5 block">
                Mines ({mineCount})
              </label>
              <input
                type="range"
                min={1}
                max={24}
                value={mineCount}
                onChange={(e) => setMineCount(parseInt(e.target.value))}
                disabled={playing}
                className="w-full accent-warning"
              />
              <div className="flex justify-between text-xs text-foreground/40 mt-1">
                <span>1</span>
                <span>24</span>
              </div>
            </div>

            {!playing ? (
              <button
                onClick={startGame}
                disabled={betAmount > balance || betAmount <= 0}
                className="w-full bg-warning hover:bg-warning/80 text-black font-bold py-3 rounded-xl transition-all hover:scale-[1.02] disabled:opacity-50"
              >
                Start Game
              </button>
            ) : (
              <button
                onClick={cashOut}
                disabled={gemsFound === 0}
                className="w-full bg-accent hover:bg-accent/80 text-black font-bold py-3 rounded-xl transition-all hover:scale-[1.02] disabled:opacity-50"
              >
                Cash Out ({currentMultiplier()}×)
              </button>
            )}

            {/* Info */}
            <div className="space-y-2 pt-2 border-t border-border">
              <div className="flex justify-between text-sm">
                <span className="text-foreground/60">Mines</span>
                <span className="text-white font-semibold">{mineCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-foreground/60">Gems</span>
                <span className="text-white font-semibold">{safeSpots}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-foreground/60">Found</span>
                <span className="text-accent font-semibold">{gemsFound}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-foreground/60">Next Multiplier</span>
                <span className="text-white font-semibold">{currentMultiplier()}×</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
