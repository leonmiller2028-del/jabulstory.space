"use client";
import { useGame } from "@/context/GameContext";
import { formatNumber } from "@/lib/utils";
import LiveBets from "@/components/LiveBets";
import Link from "next/link";
import { useState, useEffect } from "react";

const games = [
  {
    name: "Crash",
    description: "Watch the multiplier rise. Cash out before it crashes!",
    href: "/crash",
    gradient: "from-accent to-emerald-600",
    icon: "📈",
    players: 0,
    tag: "HOT",
  },
  {
    name: "Dice",
    description: "Roll over or under. Set your target and win big.",
    href: "/dice",
    gradient: "from-primary to-blue-600",
    icon: "🎲",
    players: 0,
    tag: "POPULAR",
  },
  {
    name: "Mines",
    description: "Navigate the minefield. More gems = bigger rewards.",
    href: "/mines",
    gradient: "from-warning to-orange-600",
    icon: "💎",
    players: 0,
    tag: "NEW",
  },
  {
    name: "Slots",
    description: "Spin the reels and hit the jackpot with Jabul tokens.",
    href: "/slots",
    gradient: "from-purple to-pink-600",
    icon: "🎰",
    players: 0,
    tag: "JACKPOT",
  },
];

function AnimatedCounter({ target, duration = 2000 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const startTime = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return <span>{count.toLocaleString()}</span>;
}

export default function Home() {
  const { balance, totalWagered } = useGame();
  const [playerCounts, setPlayerCounts] = useState<number[]>([]);

  useEffect(() => {
    setPlayerCounts(games.map(() => Math.floor(Math.random() * 500) + 100));
    const interval = setInterval(() => {
      setPlayerCounts(games.map(() => Math.floor(Math.random() * 500) + 100));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-accent/20 via-primary/20 to-purple/20 p-8 md:p-12 animate-gradient-x border border-border">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--color-accent)_0%,_transparent_50%)] opacity-10" />
        <div className="absolute top-4 right-4 text-6xl md:text-8xl opacity-20 animate-bounce">
          🚀
        </div>
        <div className="relative z-10">
          <div className="inline-block px-3 py-1 bg-accent/20 border border-accent/30 rounded-full text-accent text-xs font-bold mb-4 uppercase tracking-wider">
            Live on Jabul Network
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-3">
            Welcome to <span className="text-accent animate-neon-pulse">JabulStory</span>
          </h1>
          <p className="text-foreground text-lg max-w-xl mb-6">
            The ultimate crypto casino powered by Jabul tokens. Play crash, dice, mines, and slots with instant payouts.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/crash"
              className="bg-accent hover:bg-accent/80 text-black font-bold px-6 py-3 rounded-xl transition-all hover:scale-105 hover:shadow-lg hover:shadow-accent/25"
            >
              Play Now
            </Link>
            <div className="bg-surface/80 backdrop-blur px-6 py-3 rounded-xl flex items-center gap-2 border border-border">
              <div className="w-5 h-5 rounded-full bg-gradient-to-r from-gold to-warning flex items-center justify-center text-[9px] font-bold text-black">
                J
              </div>
              <span className="text-white font-bold">{formatNumber(balance)}</span>
              <span className="text-foreground/60 text-sm">JABUL</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Online Players", value: 2847, color: "text-accent" },
          { label: "Total Wagered", value: 8439201, color: "text-primary" },
          { label: "Games Played", value: 1294832, color: "text-warning" },
          { label: "Total Won", value: 4219600, color: "text-purple" },
        ].map((stat) => (
          <div key={stat.label} className="bg-surface rounded-xl p-4 border border-border">
            <div className="text-xs text-foreground/50 uppercase tracking-wider mb-1">{stat.label}</div>
            <div className={`text-xl md:text-2xl font-bold ${stat.color}`}>
              <AnimatedCounter target={stat.value} />
            </div>
          </div>
        ))}
      </div>

      {/* Games Grid */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Games</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {games.map((game, i) => (
            <Link key={game.name} href={game.href}>
              <div className="game-card-hover bg-surface rounded-xl overflow-hidden border border-border group cursor-pointer">
                <div className={`h-36 bg-gradient-to-br ${game.gradient} relative flex items-center justify-center`}>
                  <span className="text-6xl group-hover:scale-125 transition-transform duration-300">
                    {game.icon}
                  </span>
                  <div className="absolute top-3 right-3 px-2 py-0.5 bg-black/40 backdrop-blur rounded-full text-[10px] font-bold text-white uppercase">
                    {game.tag}
                  </div>
                  <div className="absolute bottom-3 left-3 flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                    <span className="text-white/80 text-xs font-medium">
                      {playerCounts[i] || 0} playing
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-white font-bold text-lg mb-1">{game.name}</h3>
                  <p className="text-foreground text-sm">{game.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Live Bets */}
      <LiveBets />

      {/* Footer */}
      <footer className="border-t border-border pt-6 pb-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent to-primary flex items-center justify-center font-bold text-white text-sm">
            J
          </div>
          <span className="text-lg font-bold text-white">
            Jabul<span className="text-accent">Story</span>
          </span>
        </div>
        <p className="text-xs text-foreground/40">
          jabulstory.space &mdash; This is a demo/entertainment site. No real money involved. Jabul tokens are virtual.
        </p>
      </footer>
    </div>
  );
}
