import {
  addChatMessage,
  ensureChatSeeded,
  formatClock,
  formatMultiplier,
  formatTokens,
  getChatMessages,
  getCurrentUser,
  initSiteChrome,
  initSpaceBackground,
  randomBetween,
  randomInt,
  refreshBalanceLabels,
  setTickerText,
  showToast,
  startBotChat,
  updateCurrentUser
} from "./common.js";

const state = {
  queuedBet: null,
  activeBet: null,
  isRoundRunning: false,
  currentMultiplier: 1,
  bustPoint: 3.1,
  roundStart: 0,
  chartPoints: [{ x: 0, y: 1 }],
  roundPlayers: 152,
  roundPot: 6200,
  crashHistory: [3.72, 1.84, 5.36, 2.44, 1.21, 7.65, 2.08, 4.23],
  nextPointAt: 0,
  nextPotBumpAt: 0,
  frameId: null,
  countdownTimer: null
};

const elements = {
  tickerText: document.querySelector("#tickerText"),
  roundStateLabel: document.querySelector("#roundStateLabel"),
  multiplierValue: document.querySelector("#multiplierValue"),
  roundMeta: document.querySelector("#roundMeta"),
  roundPotLabel: document.querySelector("#roundPotLabel"),
  roundPlayersLabel: document.querySelector("#roundPlayersLabel"),
  lastBustLabel: document.querySelector("#lastBustLabel"),
  queuedBetLabel: document.querySelector("#queuedBetLabel"),
  sessionResult: document.querySelector("#sessionResult"),
  placeBetBtn: document.querySelector("#placeBetBtn"),
  cashoutBtn: document.querySelector("#cashoutBtn"),
  betInput: document.querySelector("#betInput"),
  autoCashoutInput: document.querySelector("#autoCashoutInput"),
  historyStrip: document.querySelector("#historyStrip"),
  crashPanel: document.querySelector(".crash-panel"),
  crashCanvas: document.querySelector("#crashCanvas"),
  liveFeed: document.querySelector("#liveFeed"),
  walletUser: document.querySelector("#walletUser"),
  walletAvailable: document.querySelector("#walletAvailable"),
  walletProfit: document.querySelector("#walletProfit"),
  walletStatus: document.querySelector("#walletStatus"),
  homeChatList: document.querySelector("#homeChatList"),
  homeChatForm: document.querySelector("#homeChatForm"),
  homeChatInput: document.querySelector("#homeChatInput"),
  homeChatHint: document.querySelector("#homeChatHint")
};

const crashContext = elements.crashCanvas.getContext("2d");

const playerNames = [
  "NovaStack",
  "CrashSage",
  "CashKira",
  "BetOrbit",
  "AeroDice",
  "MinesWolf",
  "TurboRTP",
  "NeonWhale",
  "DiceRider",
  "CoinPilot"
];

function getWalletSnapshot() {
  const user = getCurrentUser();
  if (!user) {
    return {
      username: "Guest",
      balance: 0,
      profit: 0,
      signedIn: false
    };
  }

  return {
    username: user.username,
    balance: user.walletBalance,
    profit: user.walletProfit,
    signedIn: true
  };
}

function refreshWalletPanel() {
  const wallet = getWalletSnapshot();
  elements.walletUser.textContent = wallet.username;
  elements.walletAvailable.textContent = `${formatTokens(wallet.balance)} JT`;

  const sign = wallet.profit >= 0 ? "+" : "-";
  elements.walletProfit.textContent = `${sign}${formatTokens(Math.abs(wallet.profit))} JT`;
  elements.walletProfit.classList.toggle("up", wallet.profit >= 0);
  elements.walletProfit.classList.toggle("down", wallet.profit < 0);

  elements.walletStatus.textContent = wallet.signedIn ? "Connected to live games" : "Sign in required for betting";
  refreshBalanceLabels();
}

function updateRoundStats() {
  elements.roundPotLabel.textContent = `${formatTokens(state.roundPot)} JT`;
  elements.roundPlayersLabel.textContent = `${state.roundPlayers}`;
  elements.lastBustLabel.textContent = formatMultiplier(state.crashHistory[0] || 1);
}

function updateQueuedLabel() {
  if (!state.queuedBet) {
    elements.queuedBetLabel.textContent = "None";
    return;
  }
  elements.queuedBetLabel.textContent = `${formatTokens(state.queuedBet.amount)} JT @ ${formatMultiplier(
    state.queuedBet.autoCashout
  )}`;
}

function appendLiveFeed(message) {
  const item = document.createElement("li");
  item.className = "feed-item";

  const text = document.createElement("span");
  text.textContent = message;

  const time = document.createElement("span");
  time.className = "time";
  time.textContent = formatClock(Date.now());

  item.append(text, time);
  elements.liveFeed.prepend(item);

  while (elements.liveFeed.children.length > 24) {
    elements.liveFeed.removeChild(elements.liveFeed.lastElementChild);
  }
}

function renderHistory() {
  elements.historyStrip.innerHTML = "";
  state.crashHistory.slice(0, 14).forEach((value) => {
    const chip = document.createElement("span");
    chip.className = "history-chip";
    if (value < 2) chip.classList.add("low");
    else if (value < 6) chip.classList.add("mid");
    else chip.classList.add("high");
    chip.textContent = formatMultiplier(value);
    elements.historyStrip.appendChild(chip);
  });
}

function updateTicker() {
  const extra = `LIVE POT ${formatTokens(state.roundPot)} JT`;
  setTickerText(elements.tickerText, extra);
}

function pickBustPoint() {
  const r = Math.random();
  const value = 1 + (Math.pow(1 - r, -1.28) - 1) * 0.4;
  return Number(Math.min(value, 35).toFixed(2));
}

function queueBet() {
  const wallet = getWalletSnapshot();
  if (!wallet.signedIn) {
    showToast("Create or sign in to place bets.", "bad");
    elements.roundMeta.textContent = "Open Account page to sign in.";
    return;
  }

  const amount = Number(elements.betInput.value);
  const autoCashout = Number(elements.autoCashoutInput.value);

  if (!Number.isFinite(amount) || amount < 1) {
    showToast("Enter a valid bet amount.", "bad");
    return;
  }
  if (!Number.isFinite(autoCashout) || autoCashout < 1.1) {
    showToast("Auto cashout must be 1.1x or higher.", "bad");
    return;
  }
  if (amount > wallet.balance) {
    showToast("Insufficient JABUL balance.", "bad");
    return;
  }

  state.queuedBet = { amount, autoCashout };
  updateQueuedLabel();
  showToast(`Queued ${formatTokens(amount)} JT bet.`);
}

function lockQueuedBetForRound() {
  if (!state.queuedBet) return;
  let charged = false;

  updateCurrentUser((user) => {
    if (user.walletBalance < state.queuedBet.amount) return user;
    charged = true;
    user.walletBalance -= state.queuedBet.amount;
    user.walletProfit -= state.queuedBet.amount;
    return user;
  });

  if (!charged) {
    showToast("Bet canceled (balance changed).", "bad");
    state.queuedBet = null;
    updateQueuedLabel();
    refreshWalletPanel();
    return;
  }

  state.activeBet = {
    ...state.queuedBet,
    cashedOut: false
  };
  state.queuedBet = null;
  updateQueuedLabel();
  refreshWalletPanel();
  appendLiveFeed(`You entered crash with ${formatTokens(state.activeBet.amount)} JT`);
}

function cashout(mode = "manual") {
  if (!state.activeBet || state.activeBet.cashedOut || !state.isRoundRunning) {
    if (mode === "manual") showToast("No active bet to cash out.", "bad");
    return;
  }

  const payout = Math.round(state.activeBet.amount * state.currentMultiplier);
  let paid = false;

  updateCurrentUser((user) => {
    paid = true;
    user.walletBalance += payout;
    user.walletProfit += payout;
    return user;
  });

  if (!paid) {
    showToast("Sign in to play live rounds.", "bad");
    return;
  }

  state.activeBet.cashedOut = true;
  refreshWalletPanel();

  const modeLabel = mode === "auto" ? "Auto cashout" : "Cashout";
  elements.sessionResult.textContent = `${modeLabel}: +${formatTokens(payout)} JT at ${formatMultiplier(
    state.currentMultiplier
  )}`;
  appendLiveFeed(`You cashed out ${formatTokens(payout)} JT at ${formatMultiplier(state.currentMultiplier)}`);
  showToast(`${modeLabel} confirmed.`);
}

function crashRound() {
  state.isRoundRunning = false;
  cancelAnimationFrame(state.frameId);
  state.frameId = null;

  const bustedAt = state.bustPoint;
  state.currentMultiplier = bustedAt;
  elements.multiplierValue.textContent = formatMultiplier(bustedAt);
  elements.roundStateLabel.textContent = `CRASHED at ${formatMultiplier(bustedAt)}`;
  elements.roundMeta.textContent = "Rebooting game state...";
  elements.crashPanel.classList.add("crashed");

  state.crashHistory.unshift(bustedAt);
  state.crashHistory = state.crashHistory.slice(0, 25);
  renderHistory();
  updateRoundStats();

  if (state.activeBet && !state.activeBet.cashedOut) {
    elements.sessionResult.textContent = `Bet busted at ${formatMultiplier(bustedAt)}.`;
    showToast("Round busted your active bet.", "bad");
    appendLiveFeed(`You busted on ${formatMultiplier(bustedAt)}`);
  }

  const randomCashouts = randomInt(6, 14);
  for (let i = 0; i < randomCashouts; i += 1) {
    const name = playerNames[randomInt(0, playerNames.length - 1)];
    const cashAt = Number(randomBetween(1.1, Math.max(1.25, bustedAt - 0.05)).toFixed(2));
    const amount = randomInt(40, 1800);
    const won = Math.round(amount * cashAt);
    appendLiveFeed(`${name} won ${formatTokens(won)} JT at ${formatMultiplier(cashAt)}`);
  }

  state.activeBet = null;
  startCountdown(6);
}

function startRound() {
  state.isRoundRunning = true;
  state.roundStart = performance.now();
  state.currentMultiplier = 1;
  state.bustPoint = pickBustPoint();
  state.chartPoints = [{ x: 0, y: 1 }];
  state.nextPointAt = 0;
  state.nextPotBumpAt = 0;
  state.roundPlayers = randomInt(120, 240);
  state.roundPot = randomInt(4800, 14500);

  elements.crashPanel.classList.remove("crashed");
  elements.roundStateLabel.textContent = "Round in flight";
  elements.roundMeta.textContent = "Track multiplier and cash out before bust.";
  elements.multiplierValue.textContent = "1.00x";
  elements.sessionResult.textContent = "";

  lockQueuedBetForRound();
  updateRoundStats();
  updateTicker();
  runCrashFrame(performance.now());
}

function startCountdown(seconds) {
  clearInterval(state.countdownTimer);
  let remaining = seconds;
  elements.roundStateLabel.textContent = `Round starts in ${remaining}s`;
  elements.roundMeta.textContent = "Queue your bet for the next launch.";

  state.countdownTimer = setInterval(() => {
    remaining -= 1;
    elements.roundStateLabel.textContent = `Round starts in ${Math.max(remaining, 0)}s`;
    if (remaining <= 0) {
      clearInterval(state.countdownTimer);
      startRound();
    }
  }, 1000);
}

function updateMultiplier(elapsedSeconds) {
  const value = Math.exp(elapsedSeconds * 0.42);
  state.currentMultiplier = Number(Math.max(1, value).toFixed(2));
  elements.multiplierValue.textContent = formatMultiplier(state.currentMultiplier);
}

function recordPoint(elapsedSeconds) {
  state.chartPoints.push({ x: elapsedSeconds, y: state.currentMultiplier });
  if (state.chartPoints.length > 540) {
    state.chartPoints.shift();
  }
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const width = Math.floor(elements.crashCanvas.clientWidth * dpr);
  const height = Math.floor(elements.crashCanvas.clientHeight * dpr);
  if (elements.crashCanvas.width !== width || elements.crashCanvas.height !== height) {
    elements.crashCanvas.width = width;
    elements.crashCanvas.height = height;
    crashContext.setTransform(1, 0, 0, 1, 0, 0);
    crashContext.scale(dpr, dpr);
  }
}

function drawCrashChart() {
  resizeCanvas();
  const width = elements.crashCanvas.clientWidth;
  const height = elements.crashCanvas.clientHeight;
  crashContext.clearRect(0, 0, width, height);

  const yMax = Math.max(state.bustPoint * 1.08, state.currentMultiplier * 1.1, 2.4);
  const xMax = Math.max(state.chartPoints[state.chartPoints.length - 1].x, 7);

  crashContext.strokeStyle = "rgba(255,255,255,0.08)";
  crashContext.lineWidth = 1;

  for (let i = 0; i <= 5; i += 1) {
    const y = (height / 5) * i;
    crashContext.beginPath();
    crashContext.moveTo(0, y);
    crashContext.lineTo(width, y);
    crashContext.stroke();
  }

  for (let i = 0; i <= 7; i += 1) {
    const x = (width / 7) * i;
    crashContext.beginPath();
    crashContext.moveTo(x, 0);
    crashContext.lineTo(x, height);
    crashContext.stroke();
  }

  if (state.chartPoints.length < 2) return;

  crashContext.beginPath();
  state.chartPoints.forEach((point, index) => {
    const x = (point.x / xMax) * width;
    const y = height - (point.y / yMax) * height;
    if (index === 0) crashContext.moveTo(x, y);
    else crashContext.lineTo(x, y);
  });

  const lineGradient = crashContext.createLinearGradient(0, height, width, 0);
  lineGradient.addColorStop(0, "#35e6b7");
  lineGradient.addColorStop(1, "#2f9eff");
  crashContext.strokeStyle = lineGradient;
  crashContext.lineWidth = 3;
  crashContext.stroke();

  crashContext.lineTo(width, height);
  crashContext.lineTo(0, height);
  crashContext.closePath();

  const areaGradient = crashContext.createLinearGradient(0, 0, 0, height);
  areaGradient.addColorStop(0, "rgba(53, 230, 183, 0.24)");
  areaGradient.addColorStop(1, "rgba(53, 230, 183, 0)");
  crashContext.fillStyle = areaGradient;
  crashContext.fill();
}

function runCrashFrame(timestamp) {
  if (!state.isRoundRunning) return;

  const elapsedSeconds = (timestamp - state.roundStart) / 1000;
  updateMultiplier(elapsedSeconds);

  if (timestamp >= state.nextPointAt) {
    recordPoint(elapsedSeconds);
    state.nextPointAt = timestamp + 100;
  }

  if (timestamp >= state.nextPotBumpAt) {
    state.roundPot += randomInt(90, 400);
    state.roundPlayers = Math.max(80, state.roundPlayers + randomInt(-2, 4));
    updateRoundStats();
    state.nextPotBumpAt = timestamp + randomBetween(240, 520);
    updateTicker();
  }

  if (state.activeBet && !state.activeBet.cashedOut && state.currentMultiplier >= state.activeBet.autoCashout) {
    cashout("auto");
  }

  drawCrashChart();

  if (state.currentMultiplier >= state.bustPoint) {
    crashRound();
    return;
  }

  state.frameId = requestAnimationFrame(runCrashFrame);
}

function simulateLiveFeed() {
  setInterval(() => {
    if (!state.isRoundRunning) return;
    const name = playerNames[randomInt(0, playerNames.length - 1)];
    const cashAt = Number(randomBetween(1.1, state.currentMultiplier + 0.8).toFixed(2));
    const amount = randomInt(35, 1200);
    const payout = Math.round(amount * cashAt);
    appendLiveFeed(`${name} cashed ${formatTokens(payout)} JT at ${formatMultiplier(cashAt)}`);
  }, 1500);
}

function renderHomeChat() {
  const messages = getChatMessages().slice(-6).reverse();
  elements.homeChatList.innerHTML = "";

  messages.forEach((entry) => {
    const item = document.createElement("li");
    item.className = "feed-item";

    const text = document.createElement("span");
    text.textContent = `${entry.author}: ${entry.text}`;

    const time = document.createElement("span");
    time.className = "time";
    time.textContent = formatClock(entry.createdAt);

    item.append(text, time);
    elements.homeChatList.append(item);
  });

  const user = getCurrentUser();
  elements.homeChatHint.textContent = user ? `Chatting as ${user.username}` : "Sign in on Account page to chat live.";
}

function submitHomeChat(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user) {
    showToast("Sign in to post messages.", "bad");
    return;
  }

  const text = elements.homeChatInput.value.trim();
  if (!text) return;
  addChatMessage({ author: user.username, text, isBot: false });
  elements.homeChatInput.value = "";
}

function wireEvents() {
  elements.placeBetBtn.addEventListener("click", queueBet);
  elements.cashoutBtn.addEventListener("click", () => cashout("manual"));
  elements.homeChatForm.addEventListener("submit", submitHomeChat);

  document.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "b") queueBet();
    if (event.key.toLowerCase() === "c") cashout("manual");
  });

  window.addEventListener("resize", drawCrashChart);
  window.addEventListener("jabulstory:auth-updated", refreshWalletPanel);
  window.addEventListener("jabulstory:chat-updated", renderHomeChat);
}

function init() {
  initSiteChrome();
  initSpaceBackground();
  ensureChatSeeded();

  updateRoundStats();
  renderHistory();
  updateQueuedLabel();
  updateTicker();
  refreshWalletPanel();
  renderHomeChat();
  wireEvents();

  appendLiveFeed("System connected: crash engine online");
  appendLiveFeed("Tip: Press B to queue bet and C to cash out");
  appendLiveFeed("Sign in on Account page for persistent wallet");

  drawCrashChart();
  simulateLiveFeed();
  startCountdown(6);
  startBotChat(renderHomeChat);
}

init();
