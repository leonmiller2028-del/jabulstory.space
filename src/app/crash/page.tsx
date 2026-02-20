"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useGame } from "@/context/GameContext";
import BetInput from "@/components/BetInput";
import { cn, formatNumber } from "@/lib/utils";

type GameState = "waiting" | "running" | "crashed";

function generateCrashPoint(): number {
  const e = 2 ** 32;
  const h = Math.floor(Math.random() * e);
  if (h % 33 === 0) return 1.0;
  return Math.max(1, Math.floor((100 * e - h) / (e - h)) / 100);
}

export default function CrashPage() {
  const { balance, addBalance, subtractBalance, addBet } = useGame();
  const [betAmount, setBetAmount] = useState(100);
  const [gameState, setGameState] = useState<GameState>("waiting");
  const [currentMultiplier, setCurrentMultiplier] = useState(1.0);
  const [crashPoint, setCrashPoint] = useState(0);
  const [cashedOut, setCashedOut] = useState(false);
  const [cashOutMultiplier, setCashOutMultiplier] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [countdown, setCountdown] = useState(5);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const multiplierRef = useRef(1.0);

  const drawGraph = useCallback((multiplier: number, crashed: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);

    const gridColor = "rgba(47, 69, 83, 0.4)";
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 5; i++) {
      const y = (h / 5) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const x = (w / 8) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    if (multiplier <= 1.0) return;

    const maxY = Math.max(multiplier * 1.2, 2);
    const elapsed = (Date.now() - startTimeRef.current) / 1000;
    const pxPerSec = w / Math.max(elapsed * 1.2, 5);

    const gradient = ctx.createLinearGradient(0, h, 0, 0);
    if (crashed) {
      gradient.addColorStop(0, "rgba(243, 18, 96, 0)");
      gradient.addColorStop(1, "rgba(243, 18, 96, 0.3)");
    } else {
      gradient.addColorStop(0, "rgba(0, 231, 1, 0)");
      gradient.addColorStop(1, "rgba(0, 231, 1, 0.2)");
    }

    const points: [number, number][] = [];
    const steps = 200;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * elapsed;
      const m = Math.pow(Math.E, 0.06 * t);
      const x = t * pxPerSec;
      const y = h - ((m - 1) / (maxY - 1)) * h;
      points.push([x, y]);
    }

    ctx.beginPath();
    ctx.moveTo(points[0][0], h);
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(points[points.length - 1][0], h);
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.strokeStyle = crashed ? "#F31260" : "#00E701";
    ctx.lineWidth = 3;
    ctx.shadowColor = crashed ? "#F31260" : "#00E701";
    ctx.shadowBlur = 15;
    ctx.stroke();
    ctx.shadowBlur = 0;

    const lastPoint = points[points.length - 1];
    ctx.beginPath();
    ctx.arc(lastPoint[0], lastPoint[1], 6, 0, Math.PI * 2);
    ctx.fillStyle = crashed ? "#F31260" : "#00E701";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lastPoint[0], lastPoint[1], 10, 0, Math.PI * 2);
    ctx.strokeStyle = crashed ? "rgba(243,18,96,0.4)" : "rgba(0,231,1,0.4)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }, []);

  const startGame = useCallback(() => {
    const cp = generateCrashPoint();
    setCrashPoint(cp);
    setCashedOut(false);
    setCashOutMultiplier(0);
    setGameState("running");
    setCurrentMultiplier(1.0);
    multiplierRef.current = 1.0;
    startTimeRef.current = Date.now();

    const animate = () => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const m = Math.pow(Math.E, 0.06 * elapsed);
      const rounded = parseFloat(m.toFixed(2));
      multiplierRef.current = rounded;
      setCurrentMultiplier(rounded);

      if (rounded >= cp) {
        setGameState("crashed");
        setCurrentMultiplier(cp);
        drawGraph(cp, true);
        setHistory((prev) => [cp, ...prev].slice(0, 20));
        setTimeout(() => {
          setGameState("waiting");
          setCountdown(5);
        }, 3000);
        return;
      }

      drawGraph(rounded, false);
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
  }, [drawGraph]);

  useEffect(() => {
    if (gameState !== "waiting") return;
    if (countdown <= 0) {
      startGame();
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [gameState, countdown, startGame]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const [hasBet, setHasBet] = useState(false);

  const placeBet = () => {
    if (betAmount > balance || betAmount <= 0) return;
    subtractBalance(betAmount);
    setHasBet(true);
  };

  const cashOut = () => {
    if (!hasBet || cashedOut || gameState !== "running") return;
    const profit = betAmount * multiplierRef.current - betAmount;
    addBalance(betAmount * multiplierRef.current);
    setCashedOut(true);
    setCashOutMultiplier(multiplierRef.current);
    setHasBet(false);
    addBet({
      user: "You",
      game: "Crash",
      amount: betAmount,
      multiplier: multiplierRef.current,
      profit: parseFloat(profit.toFixed(2)),
    });
  };

  useEffect(() => {
    if (gameState === "crashed" && hasBet && !cashedOut) {
      setHasBet(false);
      addBet({
        user: "You",
        game: "Crash",
        amount: betAmount,
        multiplier: 0,
        profit: -betAmount,
      });
    }
  }, [gameState]);

  const drawWaiting = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const gridColor = "rgba(47, 69, 83, 0.4)";
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 5; i++) {
      const y = (rect.height / 5) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(rect.width, y);
      ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const x = (rect.width / 8) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, rect.height);
      ctx.stroke();
    }
  }, []);

  useEffect(() => {
    if (gameState === "waiting") drawWaiting();
  }, [gameState, drawWaiting]);

  return (
    <div className="p-4 md:p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-emerald-600 flex items-center justify-center text-xl">
          📈
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Crash</h1>
          <p className="text-sm text-foreground/60">Cash out before it crashes</p>
        </div>
      </div>

      {/* History */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {history.map((h, i) => (
          <div
            key={i}
            className={cn(
              "flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-bold",
              h >= 2
                ? "bg-accent/20 text-accent"
                : "bg-danger/20 text-danger"
            )}
          >
            {h.toFixed(2)}×
          </div>
        ))}
        {history.length === 0 && (
          <div className="text-sm text-foreground/40">No games yet...</div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Game Area */}
        <div className="lg:col-span-3">
          <div className="relative bg-surface rounded-2xl border border-border overflow-hidden">
            <div className="crash-canvas aspect-[16/9] max-h-[500px] relative">
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

              {/* Multiplier Overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {gameState === "waiting" && (
                  <div className="text-center">
                    <div className="text-foreground/50 text-sm mb-2">Next round in</div>
                    <div className="text-6xl md:text-8xl font-bold text-white">
                      {countdown}s
                    </div>
                  </div>
                )}
                {gameState === "running" && (
                  <div className="text-center">
                    <div
                      className="text-6xl md:text-8xl font-bold text-accent transition-all"
                      style={{
                        textShadow: "0 0 30px rgba(0, 231, 1, 0.5)",
                      }}
                    >
                      {currentMultiplier.toFixed(2)}×
                    </div>
                    {cashedOut && (
                      <div className="mt-4 bg-accent/20 border border-accent/30 rounded-xl px-6 py-3 animate-slide-in">
                        <div className="text-accent font-bold text-lg">
                          Cashed out at {cashOutMultiplier.toFixed(2)}×
                        </div>
                        <div className="text-white font-semibold">
                          +{formatNumber(betAmount * cashOutMultiplier - betAmount)} JABUL
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {gameState === "crashed" && (
                  <div className="text-center animate-shake">
                    <div className="text-sm text-foreground/50 mb-1">Crashed at</div>
                    <div
                      className="text-6xl md:text-8xl font-bold text-danger"
                      style={{
                        textShadow: "0 0 30px rgba(243, 18, 96, 0.5)",
                      }}
                    >
                      {crashPoint.toFixed(2)}×
                    </div>
                    <div className="text-danger/60 mt-2 text-lg font-semibold">BUSTED!</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bet Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-surface rounded-2xl p-4 border border-border">
            <BetInput betAmount={betAmount} setBetAmount={setBetAmount} disabled={gameState === "running" && hasBet} />

            <div className="mt-4">
              {gameState === "waiting" && !hasBet && (
                <button
                  onClick={placeBet}
                  disabled={betAmount > balance || betAmount <= 0}
                  className="w-full bg-accent hover:bg-accent/80 text-black font-bold py-3 rounded-xl transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
                >
                  Place Bet
                </button>
              )}
              {gameState === "waiting" && hasBet && (
                <button
                  disabled
                  className="w-full bg-warning/80 text-black font-bold py-3 rounded-xl"
                >
                  Waiting for round...
                </button>
              )}
              {gameState === "running" && hasBet && !cashedOut && (
                <button
                  onClick={cashOut}
                  className="w-full bg-accent hover:bg-accent/80 text-black font-bold py-3 rounded-xl transition-all hover:scale-[1.02] pulse-glow animate-pulse"
                >
                  Cash Out ({currentMultiplier.toFixed(2)}×)
                </button>
              )}
              {gameState === "running" && (!hasBet || cashedOut) && (
                <button
                  disabled
                  className="w-full bg-surface-light text-foreground/50 font-bold py-3 rounded-xl"
                >
                  {cashedOut ? "Cashed Out ✓" : "Round in progress..."}
                </button>
              )}
              {gameState === "crashed" && (
                <button
                  disabled
                  className="w-full bg-danger/20 text-danger font-bold py-3 rounded-xl"
                >
                  Crashed! Next round soon...
                </button>
              )}
            </div>

            {/* Auto Cashout */}
            <div className="mt-4">
              <label className="text-xs text-foreground/60 font-semibold uppercase tracking-wider mb-1.5 block">
                Auto Cashout
              </label>
              <div className="bg-input rounded-lg border border-border flex items-center overflow-hidden">
                <input
                  type="number"
                  defaultValue={2.0}
                  step={0.1}
                  min={1.01}
                  className="flex-1 bg-transparent px-3 py-2.5 text-white text-sm font-semibold outline-none"
                />
                <span className="px-3 text-foreground/40 text-sm">×</span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-surface rounded-2xl p-4 border border-border space-y-3">
            <div className="text-xs text-foreground/50 font-semibold uppercase tracking-wider">
              Round Info
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-foreground/60">Players</span>
              <span className="text-sm text-white font-semibold">{Math.floor(Math.random() * 200) + 50}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-foreground/60">Total Wagered</span>
              <span className="text-sm text-white font-semibold">{formatNumber(Math.random() * 50000)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
