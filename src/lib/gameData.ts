export const USERNAMES = [
  "CryptoKing99",
  "LuckyApe",
  "DiamondHands",
  "MoonShot",
  "WhaleAlert",
  "DegenerateGambler",
  "JabulWhale",
  "TokenHunter",
  "RocketMan",
  "BigWinBob",
  "CasinoQueen",
  "BetMaster",
  "HighRoller",
  "LuckyStar",
  "GamblingGod",
  "NeonNinja",
  "StackingSats",
  "ProfitHunter",
  "RiskTaker",
  "JabulLord",
  "BullRunner",
  "GreenCandle",
  "Wagmi_420",
  "ShibaInuFan",
  "PepeTrader",
  "MegaBets",
  "FloorPrice",
  "AirdropKing",
  "RugPullSurvivor",
  "YoloSwaggins",
];

export const GAME_NAMES = ["Crash", "Dice", "Mines", "Slots", "Plinko", "Limbo", "Wheel", "Keno"];

export interface LiveBet {
  id: string;
  username: string;
  game: string;
  betAmount: number;
  multiplier: number;
  payout: number;
  won: boolean;
  timestamp: number;
  avatar: string;
}

export function generateRandomBet(): LiveBet {
  const username = USERNAMES[Math.floor(Math.random() * USERNAMES.length)];
  const game = GAME_NAMES[Math.floor(Math.random() * GAME_NAMES.length)];
  const betAmount = parseFloat((Math.random() * 5000 + 10).toFixed(2));
  const won = Math.random() > 0.45;
  const multiplier = won
    ? parseFloat((Math.random() * 20 + 1.01).toFixed(2))
    : 0;
  const payout = won ? parseFloat((betAmount * multiplier).toFixed(2)) : 0;

  return {
    id: Math.random().toString(36).substr(2, 9),
    username,
    game,
    betAmount,
    multiplier,
    payout,
    won,
    timestamp: Date.now(),
    avatar: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${username}`,
  };
}

export function generateCrashHistory(): number[] {
  const history: number[] = [];
  for (let i = 0; i < 20; i++) {
    const r = Math.random();
    if (r < 0.33) {
      history.push(parseFloat((Math.random() * 0.99 + 1.0).toFixed(2)));
    } else if (r < 0.75) {
      history.push(parseFloat((Math.random() * 5 + 1.5).toFixed(2)));
    } else {
      history.push(parseFloat((Math.random() * 50 + 5).toFixed(2)));
    }
  }
  return history;
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(2) + "K";
  return n.toFixed(2);
}
