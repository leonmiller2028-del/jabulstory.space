"use client";

import Link from "next/link";

interface GameCardProps {
  title: string;
  icon: string;
  href: string;
  gradient: string;
  players: number;
  tag?: string;
  description: string;
}

export default function GameCard({
  title,
  icon,
  href,
  gradient,
  players,
  tag,
  description,
}: GameCardProps) {
  return (
    <Link href={href} className="group block">
      <div className="relative overflow-hidden rounded-xl bg-surface-800 border border-surface-700/30 hover:border-brand/30 transition-all duration-300 hover:shadow-xl hover:shadow-brand/5 hover:-translate-y-1">
        <div
          className={`h-36 ${gradient} flex items-center justify-center relative overflow-hidden`}
        >
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
          <span className="text-6xl group-hover:scale-125 transition-transform duration-500 drop-shadow-2xl relative z-10">
            {icon}
          </span>

          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-t from-transparent to-white/5" />

          {tag && (
            <div className="absolute top-2 right-2 bg-accent-red text-white text-[9px] font-bold px-2 py-0.5 rounded-full animate-pulse shadow-lg">
              {tag}
            </div>
          )}

          <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/40 backdrop-blur-sm rounded-full px-2 py-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
            <span className="text-[10px] text-white/70 font-medium">
              {players.toLocaleString()} playing
            </span>
          </div>
        </div>

        <div className="p-3">
          <h3 className="font-bold text-sm text-white group-hover:text-brand transition-colors">
            {title}
          </h3>
          <p className="text-[11px] text-surface-500 mt-0.5">{description}</p>
        </div>
      </div>
    </Link>
  );
}
