"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import ChatBox from "@/components/ChatBox";
import ParticleBackground from "@/components/ParticleBackground";
import { generateCrashHistory, USERNAMES, formatNumber } from "@/lib/gameData";

type GamePhase = "waiting" | "running" | "crashed";

interface PlayerBet {
  username: string;
  amount: number;
  cashoutAt: number | null;
  profit: number | null;
}

export default function CrashPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<GamePhase>("waiting");
  const [multiplier, setMultiplier] = useState(1.0);
  const [crashPoint, setCrashPoint] = useState(0);
  const [betAmount, setBetAmount] = useState("100");
  const [autoCashout, setAutoCashout] = useState("2.00");
  const [hasBet, setHasBet] = useState(false);
  const [hasCashedOut, setHasCashedOut] = useState(false);
  const [profit, setProfit] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [countdown, setCountdown] = useState(5);
  const [players, setPlayers] = useState<PlayerBet[]>([]);

  const multiplierRef = useRef(1.0);
  const phaseRef = useRef<GamePhase>("waiting");
  const startTimeRef = useRef(0);
  const animFrameRef = useRef(0);

  const generatePlayers = useCallback(() => {
    const count = 8 + Math.floor(Math.random() * 12);
    return Array.from({ length: count }, () => ({
      username: USERNAMES[Math.floor(Math.random() * USERNAMES.length)],
      amount: parseFloat((Math.random() * 5000 + 50).toFixed(2)),
      cashoutAt: null as number | null,
      profit: null as number | null,
    }));
  }, []);

  useEffect(() => {
    setHistory(generateCrashHistory());
  }, []);

  const generateCrashPoint = () => {
    const r = Math.random();
    if (r < 0.03) return 1.0;
    if (r < 0.15) return parseFloat((Math.random() * 0.5 + 1.0).toFixed(2));
    if (r < 0.5) return parseFloat((Math.random() * 3 + 1.5).toFixed(2));
    if (r < 0.8) return parseFloat((Math.random() * 10 + 3).toFixed(2));
    if (r < 0.95) return parseFloat((Math.random() * 50 + 10).toFixed(2));
    return parseFloat((Math.random() * 200 + 50).toFixed(2));
  };

  const drawGraph = useCallback(
    (currentMultiplier: number, crashed: boolean) => {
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
      const padding = 40;

      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = "#2f455320";
      ctx.lineWidth = 0.5;
      for (let i = 0; i < 8; i++) {
        const y = padding + ((h - padding * 2) * i) / 7;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(w - padding, y);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const x = padding + ((w - padding * 2) * i) / 7;
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, h - padding);
        ctx.stroke();
      }

      const elapsed =
        phaseRef.current === "running"
          ? (Date.now() - startTimeRef.current) / 1000
          : 5;
      const maxTime = Math.max(elapsed, 5);
      const maxMult = Math.max(currentMultiplier, 2);

      const toX = (t: number) =>
        padding + (t / maxTime) * (w - padding * 2);
      const toY = (m: number) =>
        h - padding - ((m - 1) / (maxMult - 1)) * (h - padding * 2);

      const numPoints = Math.min(200, Math.floor(elapsed * 30));
      const points: [number, number][] = [];

      for (let i = 0; i <= numPoints; i++) {
        const t = (i / numPoints) * elapsed;
        const m = Math.pow(Math.E, 0.06 * t);
        const clampedM = Math.min(m, currentMultiplier);
        points.push([toX(t), toY(clampedM)]);
      }

      if (points.length > 1) {
        const gradient = ctx.createLinearGradient(0, h, 0, 0);
        if (crashed) {
          gradient.addColorStop(0, "rgba(239, 68, 68, 0)");
          gradient.addColorStop(1, "rgba(239, 68, 68, 0.15)");
        } else {
          gradient.addColorStop(0, "rgba(0, 231, 1, 0)");
          gradient.addColorStop(1, "rgba(0, 231, 1, 0.15)");
        }

        ctx.beginPath();
        ctx.moveTo(points[0][0], h - padding);
        points.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.lineTo(points[points.length - 1][0], h - padding);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) {
          ctx.lineTo(points[i][0], points[i][1]);
        }
        ctx.strokeStyle = crashed ? "#ef4444" : "#00e701";
        ctx.lineWidth = 3;
        ctx.shadowColor = crashed ? "#ef4444" : "#00e701";
        ctx.shadowBlur = 15;
        ctx.stroke();
        ctx.shadowBlur = 0;

        const lastPoint = points[points.length - 1];
        ctx.beginPath();
        ctx.arc(lastPoint[0], lastPoint[1], 5, 0, Math.PI * 2);
        ctx.fillStyle = crashed ? "#ef4444" : "#00e701";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(lastPoint[0], lastPoint[1], 10, 0, Math.PI * 2);
        ctx.fillStyle = crashed ? "#ef444430" : "#00e70130";
        ctx.fill();
      }

      if (!crashed && phaseRef.current === "running") {
        const lastPoint = points[points.length - 1];
        if (lastPoint) {
          const rocketSize = 20;
          ctx.font = `${rocketSize}px serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          const angle =
            points.length > 1
              ? Math.atan2(
                  lastPoint[1] - points[points.length - 2][1],
                  lastPoint[0] - points[points.length - 2][0]
                )
              : -Math.PI / 4;

          ctx.save();
          ctx.translate(lastPoint[0], lastPoint[1] - 15);
          ctx.rotate(angle - Math.PI / 2);
          ctx.fillText("🚀", 0, 0);
          ctx.restore();
        }
      }

      if (crashed) {
        ctx.font = "bold 14px system-ui";
        ctx.fillStyle = "#ef4444";
        ctx.textAlign = "center";
        const lastPoint = points[points.length - 1];
        if (lastPoint) {
          ctx.fillText("CRASHED!", lastPoint[0], lastPoint[1] - 25);
        }
      }
    },
    []
  );

  const startRound = useCallback(() => {
    const cp = generateCrashPoint();
    setCrashPoint(cp);
    setMultiplier(1.0);
    multiplierRef.current = 1.0;
    setHasCashedOut(false);
    setProfit(0);
    setPhase("waiting");
    phaseRef.current = "waiting";
    setPlayers(generatePlayers());

    let cd = 5;
    setCountdown(cd);
    const cdInterval = setInterval(() => {
      cd -= 1;
      setCountdown(cd);
      if (cd <= 0) {
        clearInterval(cdInterval);
        setPhase("running");
        phaseRef.current = "running";
        startTimeRef.current = Date.now();
        runGame(cp);
      }
    }, 1000);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generatePlayers]);

  const runGame = (cp: number) => {
    const animate = () => {
      if (phaseRef.current !== "running") return;

      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const currentMult = parseFloat(
        Math.pow(Math.E, 0.06 * elapsed).toFixed(2)
      );

      if (currentMult >= cp) {
        multiplierRef.current = cp;
        setMultiplier(cp);
        setPhase("crashed");
        phaseRef.current = "crashed";
        drawGraph(cp, true);

        setHistory((prev) => [cp, ...prev].slice(0, 20));

        setPlayers((prev) =>
          prev.map((p) =>
            p.cashoutAt === null
              ? { ...p, cashoutAt: 0, profit: -p.amount }
              : p
          )
        );

        setTimeout(startRound, 4000);
        return;
      }

      multiplierRef.current = currentMult;
      setMultiplier(currentMult);
      drawGraph(currentMult, false);

      setPlayers((prev) =>
        prev.map((p) => {
          if (p.cashoutAt !== null) return p;
          const autoCo = 1.5 + Math.random() * (cp - 1.5);
          if (currentMult >= autoCo && Math.random() > 0.95) {
            return {
              ...p,
              cashoutAt: currentMult,
              profit: parseFloat((p.amount * currentMult - p.amount).toFixed(2)),
            };
          }
          return p;
        })
      );

      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    startRound();
    return () => cancelAnimationFrame(animFrameRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBet = () => {
    if (phase !== "waiting" || hasBet) return;
    setHasBet(true);
  };

  const handleCashout = () => {
    if (phase !== "running" || !hasBet || hasCashedOut) return;
    setHasCashedOut(true);
    const p = parseFloat(betAmount) * multiplier - parseFloat(betAmount);
    setProfit(parseFloat(p.toFixed(2)));
  };

  return (
    <div className="min-h-screen bg-surface-900 relative">
      <ParticleBackground />
      <Navbar />
      <Sidebar />
      <ChatBox />

      <main className="pt-16 lg:pl-56 xl:pr-72 relative z-10">
        <div className="p-4 md:p-6 max-w-6xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-surface-500 mb-4">
            <a href="/" className="hover:text-white transition-colors">
              Casino
            </a>
            <span>/</span>
            <span className="text-white">Crash</span>
          </div>

          {/* Crash History */}
          <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
            {history.map((val, i) => (
              <span
                key={i}
                className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap flex-shrink-0 ${
                  val < 1.5
                    ? "bg-accent-red/20 text-accent-red"
                    : val < 3
                      ? "bg-accent-blue/20 text-accent-blue"
                      : val < 10
                        ? "bg-accent-purple/20 text-accent-purple"
                        : "bg-accent-yellow/20 text-accent-yellow animate-glow-pulse"
                }`}
              >
                {val.toFixed(2)}x
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr,320px] gap-4">
            {/* Game Area */}
            <div className="bg-surface-800 rounded-xl border border-surface-700/30 overflow-hidden">
              <div className="relative aspect-[16/10] bg-surface-900/50">
                <canvas
                  ref={canvasRef}
                  className="w-full h-full"
                  style={{ display: "block" }}
                />

                {/* Overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  {phase === "waiting" && (
                    <div className="text-center animate-fade-in">
                      <div className="text-5xl mb-3 animate-bounce-slow">
                        🚀
                      </div>
                      <div className="text-3xl font-black text-white mb-1">
                        Starting in{" "}
                        <span className="text-brand text-glow">
                          {countdown}s
                        </span>
                      </div>
                      <div className="text-surface-500 text-sm">
                        Place your bets now!
                      </div>
                    </div>
                  )}
                  {phase === "running" && (
                    <div className="text-center">
                      <div
                        className={`text-6xl md:text-8xl font-black tabular-nums ${
                          multiplier > 5
                            ? "text-accent-yellow text-glow"
                            : multiplier > 2
                              ? "text-brand text-glow"
                              : "text-white"
                        }`}
                      >
                        {multiplier.toFixed(2)}x
                      </div>
                    </div>
                  )}
                  {phase === "crashed" && (
                    <div className="text-center animate-crash">
                      <div className="text-5xl mb-2">💥</div>
                      <div className="text-5xl md:text-7xl font-black text-accent-red text-glow-red">
                        {crashPoint.toFixed(2)}x
                      </div>
                      <div className="text-accent-red text-sm font-bold mt-1">
                        CRASHED!
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bet Controls */}
            <div className="space-y-3">
              <div className="bg-surface-800 rounded-xl border border-surface-700/30 p-4">
                <div className="flex gap-2 mb-4">
                  <button className="flex-1 bg-surface-700 text-white font-bold py-2 rounded-lg text-sm">
                    Manual
                  </button>
                  <button className="flex-1 bg-surface-800 text-surface-500 font-bold py-2 rounded-lg text-sm hover:text-white transition-colors">
                    Auto
                  </button>
                </div>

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
                      className="flex-1 bg-transparent text-white font-mono text-sm py-2.5 outline-none"
                    />
                    <div className="flex gap-1 pr-2">
                      <button
                        onClick={() =>
                          setBetAmount((prev) =>
                            (parseFloat(prev) / 2).toFixed(2)
                          )
                        }
                        className="text-[10px] font-bold text-surface-500 hover:text-white bg-surface-700 px-2 py-1 rounded transition-colors"
                      >
                        ½
                      </button>
                      <button
                        onClick={() =>
                          setBetAmount((prev) =>
                            (parseFloat(prev) * 2).toFixed(2)
                          )
                        }
                        className="text-[10px] font-bold text-surface-500 hover:text-white bg-surface-700 px-2 py-1 rounded transition-colors"
                      >
                        2x
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="text-[10px] uppercase tracking-wider text-surface-500 font-semibold mb-1 block">
                    Auto Cashout
                  </label>
                  <div className="flex items-center bg-surface-900/50 rounded-lg border border-surface-700/30 focus-within:border-brand/30">
                    <input
                      type="number"
                      value={autoCashout}
                      onChange={(e) => setAutoCashout(e.target.value)}
                      step="0.01"
                      className="flex-1 bg-transparent text-white font-mono text-sm py-2.5 px-3 outline-none"
                    />
                    <span className="text-surface-500 text-sm pr-3">x</span>
                  </div>
                </div>

                {phase === "waiting" && !hasBet && (
                  <button
                    onClick={handleBet}
                    className="w-full bg-brand hover:bg-brand-dark text-surface-900 font-black py-3 rounded-xl text-sm transition-all hover:shadow-lg hover:shadow-brand/30 active:scale-95 animate-pulse-glow"
                  >
                    BET {parseFloat(betAmount).toFixed(2)} JABUL
                  </button>
                )}
                {phase === "waiting" && hasBet && (
                  <button className="w-full bg-surface-600 text-white font-bold py-3 rounded-xl text-sm cursor-not-allowed">
                    Waiting for round...
                  </button>
                )}
                {phase === "running" && hasBet && !hasCashedOut && (
                  <button
                    onClick={handleCashout}
                    className="w-full bg-accent-yellow hover:bg-accent-yellow/80 text-surface-900 font-black py-3 rounded-xl text-sm transition-all active:scale-95 animate-pulse"
                  >
                    CASHOUT {(parseFloat(betAmount) * multiplier).toFixed(2)}{" "}
                    JABUL
                  </button>
                )}
                {phase === "running" && hasBet && hasCashedOut && (
                  <div className="w-full bg-brand/20 text-brand font-black py-3 rounded-xl text-sm text-center">
                    +{profit.toFixed(2)} JABUL WON! 🎉
                  </div>
                )}
                {phase === "running" && !hasBet && (
                  <button className="w-full bg-surface-600 text-surface-500 font-bold py-3 rounded-xl text-sm cursor-not-allowed">
                    Round in progress...
                  </button>
                )}
                {phase === "crashed" && (
                  <button className="w-full bg-surface-600 text-surface-500 font-bold py-3 rounded-xl text-sm cursor-not-allowed">
                    Round ended. Next round soon...
                  </button>
                )}
              </div>

              {/* Players */}
              <div className="bg-surface-800 rounded-xl border border-surface-700/30 overflow-hidden">
                <div className="flex items-center justify-between p-3 border-b border-surface-700/30">
                  <span className="text-xs font-semibold">Players</span>
                  <span className="text-[10px] text-surface-500">
                    {players.length} bets
                  </span>
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {players.map((p, i) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between px-3 py-1.5 text-xs border-b border-surface-700/10 ${
                        p.cashoutAt !== null && p.cashoutAt > 0
                          ? "bg-brand/5"
                          : p.cashoutAt === 0
                            ? "bg-accent-red/5"
                            : ""
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-[7px] font-bold">
                          {p.username[0]}
                        </div>
                        <span className="text-surface-500">{p.username}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-surface-500">
                          {formatNumber(p.amount)}
                        </span>
                        {p.cashoutAt !== null && p.cashoutAt > 0 ? (
                          <span className="text-brand font-bold">
                            {p.cashoutAt.toFixed(2)}x
                          </span>
                        ) : p.cashoutAt === 0 ? (
                          <span className="text-accent-red font-bold">
                            ---
                          </span>
                        ) : (
                          <span className="text-surface-500">-</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
