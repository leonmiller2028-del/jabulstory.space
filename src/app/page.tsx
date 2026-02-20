"use client";

import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import ChatBox from "@/components/ChatBox";
import GameCard from "@/components/GameCard";
import LiveBets from "@/components/LiveBets";
import StatsBar from "@/components/StatsBar";
import ParticleBackground from "@/components/ParticleBackground";

const games = [
  {
    title: "Crash",
    icon: "🚀",
    href: "/games/crash",
    gradient: "bg-gradient-to-br from-red-900/60 via-orange-900/40 to-yellow-900/30",
    players: 4892,
    tag: "POPULAR",
    description: "Watch the multiplier fly and cash out before it crashes!",
  },
  {
    title: "Dice",
    icon: "🎲",
    href: "/games/dice",
    gradient: "bg-gradient-to-br from-blue-900/60 via-cyan-900/40 to-teal-900/30",
    players: 3241,
    description: "Roll over or under your target number to win big.",
  },
  {
    title: "Mines",
    icon: "💣",
    href: "/games/mines",
    gradient: "bg-gradient-to-br from-purple-900/60 via-pink-900/40 to-rose-900/30",
    players: 2156,
    tag: "HOT",
    description: "Navigate the minefield and collect gems for multipliers.",
  },
  {
    title: "Slots",
    icon: "🎰",
    href: "/games/slots",
    gradient: "bg-gradient-to-br from-yellow-900/60 via-amber-900/40 to-orange-900/30",
    players: 5678,
    tag: "NEW",
    description: "Spin the reels and match symbols for massive payouts.",
  },
  {
    title: "Plinko",
    icon: "📊",
    href: "#",
    gradient: "bg-gradient-to-br from-green-900/60 via-emerald-900/40 to-teal-900/30",
    players: 1892,
    description: "Drop the ball and watch it bounce for big prizes.",
  },
  {
    title: "Limbo",
    icon: "🎯",
    href: "#",
    gradient: "bg-gradient-to-br from-indigo-900/60 via-violet-900/40 to-purple-900/30",
    players: 2467,
    description: "Set your target and hope the multiplier goes above it.",
  },
  {
    title: "Wheel",
    icon: "🎡",
    href: "#",
    gradient: "bg-gradient-to-br from-pink-900/60 via-rose-900/40 to-red-900/30",
    players: 1345,
    description: "Spin the wheel of fortune for instant wins.",
  },
  {
    title: "Keno",
    icon: "🔢",
    href: "#",
    gradient: "bg-gradient-to-br from-cyan-900/60 via-blue-900/40 to-indigo-900/30",
    players: 987,
    description: "Pick your lucky numbers and watch the draw.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-surface-900 relative">
      <ParticleBackground />
      <Navbar />
      <Sidebar />
      <ChatBox />

      <main className="pt-16 lg:pl-56 xl:pr-72 relative z-10">
        <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
          {/* Hero Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-surface-800 via-surface-700 to-surface-800 border border-surface-700/50 p-6 md:p-10">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 right-0 w-96 h-96 bg-brand/20 rounded-full blur-[100px]" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent-blue/20 rounded-full blur-[100px]" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-accent-purple/20 rounded-full blur-[80px]" />
            </div>

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] font-bold bg-brand/20 text-brand px-2 py-0.5 rounded-full animate-pulse">
                  LIVE NOW
                </span>
                <span className="text-[10px] font-bold bg-accent-purple/20 text-accent-purple px-2 py-0.5 rounded-full">
                  SEASON 4
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-black mb-3">
                <span className="text-brand text-glow animate-neon-flicker">
                  JABUL
                </span>
                <span className="text-white">STORY</span>
              </h1>
              <p className="text-surface-500 text-sm md:text-base max-w-lg mb-5">
                The ultimate degen casino. Play with Jabul Tokens, win massive
                multipliers, and climb the VIP ranks. 100% provably fair.
              </p>
              <div className="flex flex-wrap gap-3">
                <button className="bg-brand hover:bg-brand-dark text-surface-900 font-bold px-6 py-2.5 rounded-xl text-sm transition-all hover:shadow-lg hover:shadow-brand/30 active:scale-95 animate-pulse-glow">
                  Play Crash Now
                </button>
                <button className="bg-surface-600/50 hover:bg-surface-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all border border-surface-600/50 hover:border-brand/30">
                  Claim Free Tokens
                </button>
              </div>
            </div>

            <div className="absolute right-6 top-1/2 -translate-y-1/2 text-8xl md:text-[120px] animate-float opacity-80 hidden md:block select-none">
              🚀
            </div>
          </div>

          <StatsBar />

          {/* Games Grid */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span className="text-brand">●</span> Casino Games
              </h2>
              <div className="flex items-center gap-2">
                <button className="text-[10px] font-bold bg-surface-700 text-brand px-3 py-1 rounded-full">
                  ALL
                </button>
                <button className="text-[10px] font-bold text-surface-500 hover:text-white px-3 py-1 rounded-full transition-colors">
                  ORIGINALS
                </button>
                <button className="text-[10px] font-bold text-surface-500 hover:text-white px-3 py-1 rounded-full transition-colors">
                  SLOTS
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {games.map((game) => (
                <GameCard key={game.title} {...game} />
              ))}
            </div>
          </div>

          <LiveBets />

          {/* Promo Banner */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-accent-purple/20 via-accent-pink/10 to-accent-blue/20 border border-accent-purple/20 p-6">
            <div className="absolute inset-0">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent-purple/10 rounded-full blur-[80px]" />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold mb-1">
                  🎁 Daily Rakeback & Rewards
                </h3>
                <p className="text-surface-500 text-sm">
                  Earn up to 15% rakeback on every bet. Claim your free daily
                  bonus now.
                </p>
              </div>
              <button className="bg-accent-purple hover:bg-accent-purple/80 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all whitespace-nowrap">
                Claim Rewards
              </button>
            </div>
          </div>

          {/* Footer */}
          <footer className="border-t border-surface-700/30 pt-6 pb-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
              <div>
                <h4 className="text-xs font-bold text-surface-500 uppercase tracking-wider mb-3">
                  Casino
                </h4>
                <div className="space-y-2 text-sm text-surface-500">
                  <div className="hover:text-white cursor-pointer transition-colors">Games</div>
                  <div className="hover:text-white cursor-pointer transition-colors">Promotions</div>
                  <div className="hover:text-white cursor-pointer transition-colors">VIP Club</div>
                  <div className="hover:text-white cursor-pointer transition-colors">Blog</div>
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-surface-500 uppercase tracking-wider mb-3">
                  Support
                </h4>
                <div className="space-y-2 text-sm text-surface-500">
                  <div className="hover:text-white cursor-pointer transition-colors">Help Center</div>
                  <div className="hover:text-white cursor-pointer transition-colors">Fairness</div>
                  <div className="hover:text-white cursor-pointer transition-colors">Live Support</div>
                  <div className="hover:text-white cursor-pointer transition-colors">Bug Bounty</div>
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-surface-500 uppercase tracking-wider mb-3">
                  Community
                </h4>
                <div className="space-y-2 text-sm text-surface-500">
                  <div className="hover:text-white cursor-pointer transition-colors">Twitter</div>
                  <div className="hover:text-white cursor-pointer transition-colors">Discord</div>
                  <div className="hover:text-white cursor-pointer transition-colors">Telegram</div>
                  <div className="hover:text-white cursor-pointer transition-colors">Forum</div>
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-surface-500 uppercase tracking-wider mb-3">
                  Legal
                </h4>
                <div className="space-y-2 text-sm text-surface-500">
                  <div className="hover:text-white cursor-pointer transition-colors">Terms</div>
                  <div className="hover:text-white cursor-pointer transition-colors">Privacy</div>
                  <div className="hover:text-white cursor-pointer transition-colors">AML Policy</div>
                  <div className="hover:text-white cursor-pointer transition-colors">Responsible Gaming</div>
                </div>
              </div>
            </div>
            <div className="neon-line mb-4" />
            <div className="flex flex-col md:flex-row items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand to-accent-blue flex items-center justify-center font-black text-surface-900 text-sm">
                  J
                </div>
                <span className="text-sm font-bold">
                  <span className="text-brand">Jabul</span>Story
                </span>
              </div>
              <p className="text-[10px] text-surface-500 text-center">
                JabulStory is a fun demo site. No real gambling takes place. All tokens are fictional. 18+
              </p>
              <div className="text-[10px] text-surface-500">
                &copy; 2026 JabulStory. All rights reserved.
              </div>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
