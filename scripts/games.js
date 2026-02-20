import {
  formatClock,
  formatTokens,
  getCurrentUser,
  initSiteChrome,
  initSpaceBackground,
  randomBetween,
  randomInt,
  refreshBalanceLabels,
  setTickerText,
  showToast,
  updateCurrentUser
} from "./common.js";

const gameCatalog = [
  {
    id: "jabul-crash",
    name: "JABUL Crash",
    category: "originals",
    badge: "live",
    description: "Hold and cash out before the multiplier explodes.",
    rtp: 98.2,
    minStake: 100,
    popularity: 99
  },
  {
    id: "infinity-dice",
    name: "Infinity Dice",
    category: "table",
    badge: "hot",
    description: "Set custom win chance and chase fast payouts.",
    rtp: 97.6,
    minStake: 75,
    popularity: 91
  },
  {
    id: "neon-roulette",
    name: "Neon Roulette",
    category: "live",
    badge: "live",
    description: "Live wheel action with classic inside and outside bets.",
    rtp: 97.3,
    minStake: 150,
    popularity: 85
  },
  {
    id: "mines-rush",
    name: "Mines Rush",
    category: "originals",
    badge: "new",
    description: "Pick safe tiles and stack multipliers each move.",
    rtp: 96.5,
    minStake: 120,
    popularity: 90
  },
  {
    id: "joker-volt",
    name: "Joker Volt Slots",
    category: "slots",
    badge: "hot",
    description: "High-volatility slot with stacked wild reels.",
    rtp: 96.2,
    minStake: 60,
    popularity: 78
  },
  {
    id: "midnight-bj",
    name: "Midnight Blackjack",
    category: "live",
    badge: "live",
    description: "Live blackjack table with side bet options.",
    rtp: 99.1,
    minStake: 200,
    popularity: 83
  },
  {
    id: "nebula-plinko",
    name: "Nebula Plinko",
    category: "originals",
    badge: "new",
    description: "Drop balls across risk tiers and random multipliers.",
    rtp: 97.1,
    minStake: 90,
    popularity: 87
  },
  {
    id: "space-keno",
    name: "Space Keno",
    category: "table",
    badge: "hot",
    description: "Fast draw cycles and combo payout ladders.",
    rtp: 95.9,
    minStake: 45,
    popularity: 66
  },
  {
    id: "ultra-baccarat",
    name: "Ultra Baccarat",
    category: "live",
    badge: "live",
    description: "Smooth live baccarat tables with fast dealing.",
    rtp: 98.9,
    minStake: 180,
    popularity: 74
  },
  {
    id: "jabul-footy",
    name: "JABUL Football Mix",
    category: "sports",
    badge: "new",
    description: "Demo sportsbook market board for weekend fixtures.",
    rtp: 93.7,
    minStake: 200,
    popularity: 64
  },
  {
    id: "galaxy-reels",
    name: "Galaxy Reels",
    category: "slots",
    badge: "new",
    description: "Cluster pays and random free spin boosters.",
    rtp: 96.9,
    minStake: 50,
    popularity: 71
  },
  {
    id: "quantum-hi-lo",
    name: "Quantum Hi-Lo",
    category: "table",
    badge: "hot",
    description: "Card guess streak game with optional hedge mode.",
    rtp: 97.4,
    minStake: 80,
    popularity: 62
  },
  {
    id: "aces-poker",
    name: "Aces Video Poker",
    category: "table",
    badge: "new",
    description: "Five-card draw with turbo hand replay.",
    rtp: 98.5,
    minStake: 100,
    popularity: 58
  },
  {
    id: "orbit-derby",
    name: "Orbit Derby",
    category: "sports",
    badge: "hot",
    description: "Demo racing board with rolling odds market.",
    rtp: 94.2,
    minStake: 125,
    popularity: 56
  },
  {
    id: "lucky-striker",
    name: "Lucky Striker",
    category: "slots",
    badge: "live",
    description: "Medium volatility slot tuned for frequent hits.",
    rtp: 97.2,
    minStake: 55,
    popularity: 69
  },
  {
    id: "sky-temple",
    name: "Sky Temple Megaways",
    category: "slots",
    badge: "hot",
    description: "Megaways slot with mystery multiplier symbols.",
    rtp: 96.4,
    minStake: 85,
    popularity: 73
  }
];

const elements = {
  tickerText: document.querySelector("#tickerText"),
  gamesGridLarge: document.querySelector("#gamesGridLarge"),
  gameSearch: document.querySelector("#gameSearch"),
  gameCategory: document.querySelector("#gameCategory"),
  gameSort: document.querySelector("#gameSort"),
  gamesCount: document.querySelector("#gamesCount"),
  usersOnline: document.querySelector("#usersOnline"),
  recentPlays: document.querySelector("#recentPlays")
};

const state = {
  recentPlays: [],
  filteredGames: [...gameCatalog]
};

function updateTicker() {
  setTickerText(elements.tickerText, `${state.filteredGames.length} games live in lobby`);
}

function getFilteredGames() {
  const search = elements.gameSearch.value.trim().toLowerCase();
  const category = elements.gameCategory.value;
  const sort = elements.gameSort.value;

  let results = [...gameCatalog];

  if (category !== "all") {
    results = results.filter((game) => game.category === category);
  }

  if (search) {
    results = results.filter(
      (game) => game.name.toLowerCase().includes(search) || game.description.toLowerCase().includes(search)
    );
  }

  if (sort === "rtp") {
    results.sort((a, b) => b.rtp - a.rtp);
  } else if (sort === "stake") {
    results.sort((a, b) => a.minStake - b.minStake);
  } else {
    results.sort((a, b) => b.popularity - a.popularity);
  }

  return results;
}

function badgeClass(value) {
  if (value === "live") return "badge live";
  if (value === "hot") return "badge hot";
  return "badge new";
}

function renderGames() {
  state.filteredGames = getFilteredGames();
  elements.gamesGridLarge.innerHTML = "";
  elements.gamesCount.textContent = `${state.filteredGames.length}`;

  state.filteredGames.forEach((game) => {
    const card = document.createElement("article");
    card.className = "game-card";

    const players = randomInt(280, 3200);
    const volume = randomInt(22000, 340000);

    card.innerHTML = `
      <div class="game-header">
        <h4>${game.name}</h4>
        <span class="${badgeClass(game.badge)}">${game.badge}</span>
      </div>
      <p>${game.description}</p>
      <strong>${game.category.toUpperCase()}</strong>
      <div class="game-meta">
        <span class="stat-chip">RTP ${game.rtp.toFixed(1)}%</span>
        <span class="stat-chip">Min ${formatTokens(game.minStake)} JT</span>
        <span class="stat-chip">${formatTokens(players)} players</span>
        <span class="stat-chip">${formatTokens(volume)} JT volume</span>
      </div>
      <div class="game-actions">
        <button class="btn btn-primary small" type="button" data-play-id="${game.id}">Play ${formatTokens(game.minStake)} JT</button>
        <a class="btn small ghost" href="/index.html">Open</a>
      </div>
    `;

    elements.gamesGridLarge.append(card);
  });

  if (state.filteredGames.length === 0) {
    const empty = document.createElement("p");
    empty.className = "hint";
    empty.textContent = "No games match that filter yet.";
    elements.gamesGridLarge.append(empty);
  }

  updateTicker();
}

function pushRecentPlay(message, tone = "neutral") {
  state.recentPlays.unshift({
    message,
    tone,
    timestamp: Date.now()
  });
  state.recentPlays = state.recentPlays.slice(0, 18);
  renderRecentPlays();
}

function renderRecentPlays() {
  elements.recentPlays.innerHTML = "";
  state.recentPlays.forEach((entry) => {
    const item = document.createElement("li");
    item.className = "feed-item";

    const text = document.createElement("span");
    text.textContent = entry.message;
    if (entry.tone === "win") text.classList.add("up");
    if (entry.tone === "loss") text.classList.add("down");

    const time = document.createElement("span");
    time.className = "time";
    time.textContent = formatClock(entry.timestamp);

    item.append(text, time);
    elements.recentPlays.append(item);
  });

  if (state.recentPlays.length === 0) {
    const item = document.createElement("li");
    item.className = "feed-item";
    item.innerHTML = `<span>Play a game to see your history.</span><span class="time">--:--</span>`;
    elements.recentPlays.append(item);
  }
}

function runDemoRound(game) {
  const user = getCurrentUser();
  if (!user) {
    showToast("Sign in to play demo rounds.", "bad");
    setTimeout(() => {
      window.location.href = "/auth.html";
    }, 900);
    return;
  }

  let stakeApplied = false;
  updateCurrentUser((entry) => {
    if (entry.walletBalance < game.minStake) return entry;
    stakeApplied = true;
    entry.walletBalance -= game.minStake;
    entry.walletProfit -= game.minStake;
    return entry;
  });

  if (!stakeApplied) {
    showToast("Not enough JABUL balance for that game.", "bad");
    return;
  }

  const winChance = Math.max(0.15, Math.min(0.9, game.rtp / 125));
  const win = Math.random() < winChance;
  const multiplier = Number(randomBetween(0.2, 4.8).toFixed(2));
  const payout = win ? Math.round(game.minStake * multiplier) : 0;

  if (payout > 0) {
    updateCurrentUser((entry) => {
      entry.walletBalance += payout;
      entry.walletProfit += payout;
      return entry;
    });
  }

  refreshBalanceLabels();

  const net = payout - game.minStake;
  if (net >= 0) {
    showToast(`Win! +${formatTokens(net)} JT on ${game.name}`);
    pushRecentPlay(`${game.name}: won ${formatTokens(payout)} JT`, "win");
  } else {
    showToast(`Lost ${formatTokens(game.minStake)} JT on ${game.name}`, "bad");
    pushRecentPlay(`${game.name}: lost ${formatTokens(game.minStake)} JT`, "loss");
  }
}

function onGameGridClick(event) {
  const button = event.target.closest("[data-play-id]");
  if (!button) return;

  const game = gameCatalog.find((entry) => entry.id === button.getAttribute("data-play-id"));
  if (!game) return;
  runDemoRound(game);
}

function startLobbyStats() {
  elements.usersOnline.textContent = `${formatTokens(randomInt(1800, 6200))}`;
  setInterval(() => {
    elements.usersOnline.textContent = `${formatTokens(randomInt(1800, 6200))}`;
  }, 2400);
}

function wireEvents() {
  [elements.gameSearch, elements.gameCategory, elements.gameSort].forEach((node) => {
    node.addEventListener("input", renderGames);
    node.addEventListener("change", renderGames);
  });

  elements.gamesGridLarge.addEventListener("click", onGameGridClick);
  window.addEventListener("jabulstory:auth-updated", refreshBalanceLabels);
}

function init() {
  initSiteChrome();
  initSpaceBackground();
  renderGames();
  renderRecentPlays();
  startLobbyStats();
  wireEvents();
  setTickerText(elements.tickerText, "Choose a game and run a demo round");
}

init();
