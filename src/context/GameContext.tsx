"use client";
import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";

interface Bet {
  id: string;
  user: string;
  game: string;
  amount: number;
  multiplier: number;
  profit: number;
  timestamp: number;
}

interface GameContextType {
  balance: number;
  setBalance: (b: number) => void;
  addBalance: (amount: number) => void;
  subtractBalance: (amount: number) => void;
  liveBets: Bet[];
  addBet: (bet: Omit<Bet, "id" | "timestamp">) => void;
  totalWagered: number;
}

const GameContext = createContext<GameContextType | null>(null);

const FAKE_USERS = [
  "CryptoKing99", "LuckyDegen", "MoonBoi", "DiamondHands",
  "WhaleAlert", "SatoshiFan", "JabulWhale", "RocketMan",
  "BetMaster", "NeonGambler", "TokenKing", "CashFlow",
  "HighRoller", "LuckyStar", "BigWinner", "JabulOG",
  "StakeGod", "CoinFlip", "MegaBet", "GoldRush",
];

const GAMES = ["Crash", "Dice", "Mines", "Slots"];

function randomBet(): Bet {
  const user = FAKE_USERS[Math.floor(Math.random() * FAKE_USERS.length)];
  const game = GAMES[Math.floor(Math.random() * GAMES.length)];
  const amount = parseFloat((Math.random() * 500 + 1).toFixed(2));
  const won = Math.random() > 0.45;
  const multiplier = won ? parseFloat((Math.random() * 10 + 1.01).toFixed(2)) : 0;
  const profit = won ? parseFloat((amount * multiplier - amount).toFixed(2)) : -amount;

  return {
    id: Math.random().toString(36).slice(2, 10),
    user,
    game,
    amount,
    multiplier,
    profit,
    timestamp: Date.now(),
  };
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [balance, setBalance] = useState(10000);
  const [liveBets, setLiveBets] = useState<Bet[]>([]);
  const [totalWagered, setTotalWagered] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const addBalance = useCallback((amount: number) => {
    setBalance((prev) => parseFloat((prev + amount).toFixed(2)));
  }, []);

  const subtractBalance = useCallback((amount: number) => {
    setBalance((prev) => parseFloat((prev - amount).toFixed(2)));
  }, []);

  const addBet = useCallback((bet: Omit<Bet, "id" | "timestamp">) => {
    const newBet: Bet = {
      ...bet,
      id: Math.random().toString(36).slice(2, 10),
      timestamp: Date.now(),
    };
    setLiveBets((prev) => [newBet, ...prev].slice(0, 50));
    setTotalWagered((prev) => prev + bet.amount);
  }, []);

  useEffect(() => {
    const initialBets = Array.from({ length: 15 }, () => randomBet());
    setLiveBets(initialBets);

    intervalRef.current = setInterval(() => {
      setLiveBets((prev) => [randomBet(), ...prev].slice(0, 50));
    }, 1500 + Math.random() * 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <GameContext.Provider
      value={{ balance, setBalance, addBalance, subtractBalance, liveBets, addBet, totalWagered }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
