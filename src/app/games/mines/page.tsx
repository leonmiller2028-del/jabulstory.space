"use client";

import { useState, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import ChatBox from "@/components/ChatBox";
import ParticleBackground from "@/components/ParticleBackground";

interface Tile {
  id: number;
  isMine: boolean;
  revealed: boolean;
}

export default function MinesPage() {
  const [betAmount, setBetAmount] = useState("100");
  const [mineCount, setMineCount] = useState(5);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [gameActive, setGameActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gemsFound, setGemsFound] = useState(0);
  const [currentMultiplier, setCurrentMultiplier] = useState(1.0);

  const totalTiles = 25;

  const calculateMultiplier = useCallback(
    (gems: number) => {
      if (gems === 0) return 1.0;
      let mult = 1.0;
      for (let i = 0; i < gems; i++) {
        mult *= (totalTiles - mineCount - i) > 0
          ? totalTiles / (totalTiles - mineCount - i)
          : totalTiles;
      }
      return parseFloat((mult * 0.97).toFixed(4));
    },
    [mineCount]
  );

  const startGame = () => {
    const minePositions = new Set<number>();
    while (minePositions.size < mineCount) {
      minePositions.add(Math.floor(Math.random() * totalTiles));
    }

    const newTiles: Tile[] = Array.from({ length: totalTiles }, (_, i) => ({
      id: i,
      isMine: minePositions.has(i),
      revealed: false,
    }));

    setTiles(newTiles);
    setGameActive(true);
    setGameOver(false);
    setGemsFound(0);
    setCurrentMultiplier(1.0);
  };

  const revealTile = (index: number) => {
    if (!gameActive || gameOver || tiles[index].revealed) return;

    const newTiles = [...tiles];
    newTiles[index] = { ...newTiles[index], revealed: true };

    if (newTiles[index].isMine) {
      newTiles.forEach((tile, i) => {
        newTiles[i] = { ...tile, revealed: true };
      });
      setTiles(newTiles);
      setGameOver(true);
      setGameActive(false);
    } else {
      setTiles(newTiles);
      const newGems = gemsFound + 1;
      setGemsFound(newGems);
      setCurrentMultiplier(calculateMultiplier(newGems));

      if (newGems >= totalTiles - mineCount) {
        setGameOver(true);
        setGameActive(false);
      }
    }
  };

  const cashout = () => {
    if (!gameActive || gemsFound === 0) return;
    setGameActive(false);
    setGameOver(true);
    const newTiles = tiles.map((t) => ({ ...t, revealed: true }));
    setTiles(newTiles);
  };

  const profit = parseFloat(
    (parseFloat(betAmount) * currentMultiplier - parseFloat(betAmount)).toFixed(
      2
    )
  );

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
            <span className="text-white">Mines</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr,280px] gap-4">
            {/* Grid */}
            <div className="bg-surface-800 rounded-xl border border-surface-700/30 p-4 md:p-6">
              {gameActive && gemsFound > 0 && (
                <div className="text-center mb-4 animate-slide-up">
                  <span className="text-3xl font-black text-brand text-glow">
                    {currentMultiplier.toFixed(4)}x
                  </span>
                  <span className="text-surface-500 text-sm ml-2">
                    (+{profit.toFixed(2)} JABUL)
                  </span>
                </div>
              )}

              <div className="grid grid-cols-5 gap-2 max-w-[400px] mx-auto">
                {(tiles.length > 0
                  ? tiles
                  : Array.from({ length: 25 }, (_, i) => ({
                      id: i,
                      isMine: false,
                      revealed: false,
                    }))
                ).map((tile, i) => (
                  <button
                    key={tile.id}
                    onClick={() => revealTile(i)}
                    disabled={!gameActive || tile.revealed}
                    className={`aspect-square rounded-xl text-2xl font-bold transition-all duration-300 flex items-center justify-center ${
                      tile.revealed
                        ? tile.isMine
                          ? "bg-accent-red/30 border border-accent-red/50 scale-95 animate-pulse"
                          : "bg-brand/20 border border-brand/50 scale-95"
                        : gameActive
                          ? "bg-surface-700 hover:bg-surface-600 border border-surface-600/50 hover:border-brand/30 hover:scale-105 cursor-pointer active:scale-95"
                          : "bg-surface-700/50 border border-surface-700/30"
                    }`}
                  >
                    {tile.revealed ? (
                      tile.isMine ? (
                        <span className="animate-bounce-slow">💣</span>
                      ) : (
                        <span className="animate-slide-up">💎</span>
                      )
                    ) : gameActive ? (
                      <span className="text-surface-600 text-lg">?</span>
                    ) : null}
                  </button>
                ))}
              </div>

              {gameOver && !gameActive && (
                <div className="text-center mt-4 animate-fade-in">
                  {gemsFound > 0 &&
                  !tiles.some((t) => t.revealed && t.isMine) ? (
                    <div className="text-brand text-lg font-bold">
                      Cashed out! +{profit.toFixed(2)} JABUL 🎉
                    </div>
                  ) : tiles.some(
                      (t) => t.revealed && t.isMine && gemsFound === 0
                    ) ? (
                    <div className="text-accent-red text-lg font-bold">
                      BOOM! Hit a mine! 💥
                    </div>
                  ) : tiles.some((t) => t.revealed && t.isMine) ? (
                    <div className="text-accent-red text-lg font-bold">
                      BOOM! Hit a mine! 💥
                    </div>
                  ) : (
                    <div className="text-accent-yellow text-lg font-bold">
                      All gems found! Incredible! 🏆
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="space-y-3">
              <div className="bg-surface-800 rounded-xl border border-surface-700/30 p-4">
                <div className="mb-3">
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
                      disabled={gameActive}
                      className="flex-1 bg-transparent text-white font-mono text-sm py-2.5 outline-none disabled:opacity-50"
                    />
                    <div className="flex gap-1 pr-2">
                      <button
                        onClick={() =>
                          setBetAmount((prev) =>
                            (parseFloat(prev) / 2).toFixed(2)
                          )
                        }
                        disabled={gameActive}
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
                        disabled={gameActive}
                        className="text-[10px] font-bold text-surface-500 hover:text-white bg-surface-700 px-2 py-1 rounded disabled:opacity-50"
                      >
                        2x
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="text-[10px] uppercase tracking-wider text-surface-500 font-semibold mb-1 block">
                    Mines ({mineCount})
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={24}
                    value={mineCount}
                    onChange={(e) => setMineCount(parseInt(e.target.value))}
                    disabled={gameActive}
                    className="w-full accent-brand"
                  />
                  <div className="flex justify-between text-[10px] text-surface-500 mt-1">
                    <span>1</span>
                    <span>24</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
                  <div className="bg-surface-900/50 rounded-lg p-2">
                    <div className="text-surface-500 text-[10px] mb-0.5">
                      Gems
                    </div>
                    <div className="font-bold text-white">{gemsFound} 💎</div>
                  </div>
                  <div className="bg-surface-900/50 rounded-lg p-2">
                    <div className="text-surface-500 text-[10px] mb-0.5">
                      Next
                    </div>
                    <div className="font-bold text-brand">
                      {calculateMultiplier(gemsFound + 1).toFixed(4)}x
                    </div>
                  </div>
                </div>

                {!gameActive ? (
                  <button
                    onClick={startGame}
                    className="w-full bg-brand hover:bg-brand-dark text-surface-900 font-black py-3 rounded-xl text-sm transition-all hover:shadow-lg hover:shadow-brand/30 active:scale-95 animate-pulse-glow"
                  >
                    BET {parseFloat(betAmount).toFixed(2)} JABUL
                  </button>
                ) : (
                  <button
                    onClick={cashout}
                    disabled={gemsFound === 0}
                    className={`w-full font-black py-3 rounded-xl text-sm transition-all active:scale-95 ${
                      gemsFound === 0
                        ? "bg-surface-600 text-surface-500 cursor-not-allowed"
                        : "bg-accent-yellow hover:bg-accent-yellow/80 text-surface-900 animate-pulse"
                    }`}
                  >
                    {gemsFound === 0
                      ? "PICK A TILE"
                      : `CASHOUT ${(parseFloat(betAmount) * currentMultiplier).toFixed(2)} JABUL`}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
