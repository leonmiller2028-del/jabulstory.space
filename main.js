const state = {
  balance: 12500,
  profit: 0,
  queuedBet: null,
  activeBet: null,
  isRoundRunning: false,
  currentMultiplier: 1,
  bustPoint: 3.72,
  roundStart: 0,
  chartPoints: [{ x: 0, y: 1 }],
  roundPlayers: 152,
  roundPot: 6200,
  crashHistory: [3.72, 1.24, 6.41, 2.02, 1.85, 11.33, 2.4, 7.15],
  animationFrame: null,
  countdownTimer: null,
  nextPotBumpAt: 0,
  nextPointAt: 0
};

const elements = {
  tokenBalance: document.querySelector("#tokenBalance"),
  walletAvailable: document.querySelector("#walletAvailable"),
  walletProfit: document.querySelector("#walletProfit"),
  queuedBetLabel: document.querySelector("#queuedBetLabel"),
  roundPotLabel: document.querySelector("#roundPotLabel"),
  roundPlayersLabel: document.querySelector("#roundPlayersLabel"),
  lastBustLabel: document.querySelector("#lastBustLabel"),
  historyStrip: document.querySelector("#historyStrip"),
  liveFeed: document.querySelector("#liveFeed"),
  tickerText: document.querySelector("#tickerText"),
  roundStateLabel: document.querySelector("#roundStateLabel"),
  multiplierValue: document.querySelector("#multiplierValue"),
  roundMeta: document.querySelector("#roundMeta"),
  betInput: document.querySelector("#betInput"),
  autoCashoutInput: document.querySelector("#autoCashoutInput"),
  placeBetBtn: document.querySelector("#placeBetBtn"),
  cashoutBtn: document.querySelector("#cashoutBtn"),
  toast: document.querySelector("#toast"),
  crashPanel: document.querySelector(".crash-panel"),
  crashCanvas: document.querySelector("#crashCanvas"),
  spaceCanvas: document.querySelector("#spaceCanvas"),
  gameDynamics: document.querySelectorAll("[data-dynamic]")
};

const crashCtx = elements.crashCanvas.getContext("2d");
const spaceCtx = elements.spaceCanvas.getContext("2d");

const playerNames = [
  "NovaStack",
  "CashKira",
  "BlitzAce",
  "TokenWolf",
  "SkyMines",
  "CrashRider",
  "LunaSpin",
  "DiceRonin",
  "JetPayout",
  "NeonWhale",
  "CoinPilot",
  "AeroBet"
];

const tickerMessages = [
  "WELCOME TO JABUL CASINO DEMO",
  "FAKE TOKENS ONLY - NO REAL MONEY",
  "LIVE CRASH ROUNDS EVERY FEW SECONDS",
  "MASSIVE MULTIPLIERS CAN BUST FAST",
  "JABULSTORY.SPACE NIGHT MODE ONLINE"
];

const spaceParticles = [];

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function randomInt(min, max) {
  return Math.floor(randomBetween(min, max + 1));
}

function formatTokens(value) {
  return Math.round(value).toLocaleString("en-US");
}

function formatMultiplier(value) {
  return `${Number(value).toFixed(2)}x`;
}

function updateWalletUI() {
  const formatted = `${formatTokens(state.balance)} JT`;
  elements.tokenBalance.textContent = formatTokens(state.balance);
  elements.walletAvailable.textContent = formatted;

  const sign = state.profit >= 0 ? "+" : "-";
  elements.walletProfit.textContent = `${sign}${formatTokens(Math.abs(state.profit))} JT`;
  elements.walletProfit.classList.toggle("up", state.profit >= 0);
}

function updateRoundStatsUI() {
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

function showToast(message, tone = "good") {
  elements.toast.textContent = message;
  elements.toast.className = `toast show ${tone}`;
  setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 1900);
}

function renderHistory() {
  elements.historyStrip.innerHTML = "";
  state.crashHistory.slice(0, 12).forEach((value) => {
    const chip = document.createElement("span");
    chip.className = "history-chip";
    if (value < 2) chip.classList.add("low");
    else if (value < 6) chip.classList.add("mid");
    else chip.classList.add("high");
    chip.textContent = formatMultiplier(value);
    elements.historyStrip.appendChild(chip);
  });
}

function pushFeed(message) {
  const item = document.createElement("li");
  item.className = "feed-item";
  item.innerHTML = `<span>${message}</span><span class="time">${new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  })}</span>`;
  elements.liveFeed.prepend(item);

  while (elements.liveFeed.children.length > 20) {
    elements.liveFeed.removeChild(elements.liveFeed.lastElementChild);
  }
}

function bumpTicker() {
  const body = [...tickerMessages];
  const dynamic = `LIVE ROUND POT ${formatTokens(state.roundPot)} JT`;
  elements.tickerText.textContent = `${body.join(" • ")} • ${dynamic} • ${body.join(" • ")} • `;
}

function pickBustPoint() {
  // Heavy tail: many low busts, rare high spikes.
  const r = Math.random();
  const value = 1 + (Math.pow(1 - r, -1.28) - 1) * 0.38;
  return Number(Math.min(value, 35).toFixed(2));
}

function queueBet() {
  const amount = Number(elements.betInput.value);
  const autoCashout = Number(elements.autoCashoutInput.value);

  if (!Number.isFinite(amount) || amount < 1) {
    showToast("Enter a valid bet amount", "bad");
    return;
  }
  if (!Number.isFinite(autoCashout) || autoCashout < 1.1) {
    showToast("Auto cashout must be 1.1x+", "bad");
    return;
  }
  if (amount > state.balance) {
    showToast("Insufficient JABUL tokens", "bad");
    return;
  }

  state.queuedBet = { amount, autoCashout };
  updateQueuedLabel();
  showToast(`Bet armed: ${formatTokens(amount)} JT`, "good");
}

function lockQueuedBetForRound() {
  if (!state.queuedBet) return;
  if (state.queuedBet.amount > state.balance) {
    state.queuedBet = null;
    updateQueuedLabel();
    return;
  }

  state.balance -= state.queuedBet.amount;
  state.activeBet = {
    ...state.queuedBet,
    cashedOut: false,
    placedAtMultiplier: 1
  };
  state.queuedBet = null;
  updateWalletUI();
  updateQueuedLabel();
  pushFeed(`You entered crash with ${formatTokens(state.activeBet.amount)} JT`);
}

function attemptCashout(mode = "manual") {
  if (!state.isRoundRunning || !state.activeBet || state.activeBet.cashedOut) {
    if (mode === "manual") showToast("No active bet to cash out", "bad");
    return;
  }

  const payout = state.activeBet.amount * state.currentMultiplier;
  const net = payout - state.activeBet.amount;
  state.balance += payout;
  state.profit += net;
  state.activeBet.cashedOut = true;

  updateWalletUI();

  const source = mode === "auto" ? "Auto cashout" : "Cashout";
  showToast(`${source}: +${formatTokens(payout)} JT at ${formatMultiplier(state.currentMultiplier)}`, "good");
  pushFeed(`You cashed out ${formatTokens(payout)} JT at ${formatMultiplier(state.currentMultiplier)}`);
}

function crashRound() {
  state.isRoundRunning = false;
  cancelAnimationFrame(state.animationFrame);
  state.animationFrame = null;

  const bustedAt = state.bustPoint;
  state.currentMultiplier = bustedAt;
  elements.multiplierValue.textContent = formatMultiplier(bustedAt);
  elements.roundStateLabel.textContent = `CRASHED at ${formatMultiplier(bustedAt)}`;
  elements.roundMeta.textContent = "Rebooting next round...";
  elements.crashPanel.classList.add("crashed");

  state.crashHistory.unshift(bustedAt);
  state.crashHistory = state.crashHistory.slice(0, 20);
  renderHistory();
  updateRoundStatsUI();

  if (state.activeBet && !state.activeBet.cashedOut) {
    showToast(`Bet busted at ${formatMultiplier(bustedAt)}`, "bad");
    pushFeed(`You busted on ${formatMultiplier(bustedAt)}`);
  }

  const fakeWins = randomInt(6, 14);
  for (let i = 0; i < fakeWins; i += 1) {
    const name = playerNames[randomInt(0, playerNames.length - 1)];
    const mult = Number(randomBetween(1.2, Math.max(1.3, bustedAt - 0.1)).toFixed(2));
    const stake = randomInt(40, 2000);
    const won = Math.round(stake * mult);
    pushFeed(`${name} won ${formatTokens(won)} JT at ${formatMultiplier(mult)}`);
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
  state.roundPlayers = randomInt(120, 200);
  state.roundPot = randomInt(4500, 15000);

  elements.crashPanel.classList.remove("crashed");
  elements.roundStateLabel.textContent = "Round in flight";
  elements.roundMeta.textContent = "Auto cashouts armed. Hold for moon multipliers.";
  elements.multiplierValue.textContent = "1.00x";

  lockQueuedBetForRound();
  updateRoundStatsUI();
  bumpTicker();
  runCrashFrame(performance.now());
}

function startCountdown(seconds) {
  clearInterval(state.countdownTimer);
  let remaining = seconds;

  elements.roundStateLabel.textContent = `Round starts in ${remaining}s`;
  elements.roundMeta.textContent = "Place your bet for the next launch";

  state.countdownTimer = setInterval(() => {
    remaining -= 1;
    elements.roundStateLabel.textContent = `Round starts in ${Math.max(remaining, 0)}s`;
    if (remaining <= 0) {
      clearInterval(state.countdownTimer);
      startRound();
    }
  }, 1000);
}

function updateCrashMultiplier(elapsedSeconds) {
  const value = Math.exp(elapsedSeconds * 0.42);
  state.currentMultiplier = Number(Math.max(1, value).toFixed(2));
  elements.multiplierValue.textContent = formatMultiplier(state.currentMultiplier);
}

function recordChartPoint(elapsedSeconds) {
  state.chartPoints.push({ x: elapsedSeconds, y: state.currentMultiplier });
  if (state.chartPoints.length > 500) {
    state.chartPoints.shift();
  }
}

function runCrashFrame(timestamp) {
  if (!state.isRoundRunning) return;

  const elapsedSeconds = (timestamp - state.roundStart) / 1000;
  updateCrashMultiplier(elapsedSeconds);

  if (timestamp >= state.nextPointAt) {
    recordChartPoint(elapsedSeconds);
    state.nextPointAt = timestamp + 100;
  }

  if (timestamp >= state.nextPotBumpAt) {
    state.roundPot += randomInt(90, 380);
    state.roundPlayers += randomInt(-1, 3);
    state.roundPlayers = Math.max(80, state.roundPlayers);
    updateRoundStatsUI();
    state.nextPotBumpAt = timestamp + randomBetween(260, 540);
  }

  if (state.activeBet && !state.activeBet.cashedOut && state.currentMultiplier >= state.activeBet.autoCashout) {
    attemptCashout("auto");
  }

  drawCrashCanvas();

  if (state.currentMultiplier >= state.bustPoint) {
    crashRound();
    return;
  }

  state.animationFrame = requestAnimationFrame(runCrashFrame);
}

function resizeCanvasToDisplaySize(canvas, context) {
  const dpr = window.devicePixelRatio || 1;
  const width = Math.floor(canvas.clientWidth * dpr);
  const height = Math.floor(canvas.clientHeight * dpr);

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.scale(dpr, dpr);
  }
}

function drawCrashCanvas() {
  resizeCanvasToDisplaySize(elements.crashCanvas, crashCtx);
  const width = elements.crashCanvas.clientWidth;
  const height = elements.crashCanvas.clientHeight;
  crashCtx.clearRect(0, 0, width, height);

  const yMax = Math.max(state.bustPoint * 1.08, state.currentMultiplier * 1.1, 2.5);
  const xMax = Math.max(state.chartPoints[state.chartPoints.length - 1].x, 7);

  crashCtx.strokeStyle = "rgba(255,255,255,0.08)";
  crashCtx.lineWidth = 1;

  for (let i = 0; i <= 5; i += 1) {
    const y = (height / 5) * i;
    crashCtx.beginPath();
    crashCtx.moveTo(0, y);
    crashCtx.lineTo(width, y);
    crashCtx.stroke();
  }

  for (let i = 0; i <= 7; i += 1) {
    const x = (width / 7) * i;
    crashCtx.beginPath();
    crashCtx.moveTo(x, 0);
    crashCtx.lineTo(x, height);
    crashCtx.stroke();
  }

  if (state.chartPoints.length < 2) return;

  crashCtx.beginPath();
  state.chartPoints.forEach((point, idx) => {
    const x = (point.x / xMax) * width;
    const y = height - (point.y / yMax) * height;
    if (idx === 0) crashCtx.moveTo(x, y);
    else crashCtx.lineTo(x, y);
  });

  const gradient = crashCtx.createLinearGradient(0, height, width, 0);
  gradient.addColorStop(0, "#37e2b0");
  gradient.addColorStop(1, "#2c9eff");
  crashCtx.strokeStyle = gradient;
  crashCtx.lineWidth = 3;
  crashCtx.stroke();

  crashCtx.lineTo(width, height);
  crashCtx.lineTo(0, height);
  crashCtx.closePath();

  const fill = crashCtx.createLinearGradient(0, 0, 0, height);
  fill.addColorStop(0, "rgba(55, 226, 176, 0.24)");
  fill.addColorStop(1, "rgba(55, 226, 176, 0)");
  crashCtx.fillStyle = fill;
  crashCtx.fill();
}

function setupSpaceParticles() {
  for (let i = 0; i < 80; i += 1) {
    spaceParticles.push({
      x: randomBetween(0, window.innerWidth),
      y: randomBetween(0, window.innerHeight),
      size: randomBetween(0.6, 2),
      speed: randomBetween(0.04, 0.28),
      alpha: randomBetween(0.2, 0.9)
    });
  }
}

function drawSpaceFrame() {
  resizeCanvasToDisplaySize(elements.spaceCanvas, spaceCtx);
  const width = elements.spaceCanvas.clientWidth;
  const height = elements.spaceCanvas.clientHeight;
  spaceCtx.clearRect(0, 0, width, height);

  const gradient = spaceCtx.createRadialGradient(
    width * 0.18,
    height * 0.1,
    10,
    width * 0.18,
    height * 0.1,
    width * 0.9
  );
  gradient.addColorStop(0, "rgba(44, 158, 255, 0.15)");
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  spaceCtx.fillStyle = gradient;
  spaceCtx.fillRect(0, 0, width, height);

  spaceParticles.forEach((p) => {
    p.y -= p.speed;
    if (p.y < -5) {
      p.y = height + 5;
      p.x = randomBetween(0, width);
    }

    const alphaWave = p.alpha * (0.5 + Math.sin((performance.now() / 1000) * p.speed * 4) * 0.5);
    spaceCtx.fillStyle = `rgba(160, 210, 255, ${alphaWave})`;
    spaceCtx.beginPath();
    spaceCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    spaceCtx.fill();
  });

  requestAnimationFrame(drawSpaceFrame);
}

function simulateLiveFeed() {
  setInterval(() => {
    if (!state.isRoundRunning) return;
    const name = playerNames[randomInt(0, playerNames.length - 1)];
    const cashout = Number(randomBetween(1.1, Math.max(1.3, state.currentMultiplier + 0.5)).toFixed(2));
    const amount = randomInt(30, 1400);
    const payout = Math.round(amount * cashout);
    pushFeed(`${name} cashed ${formatTokens(payout)} JT at ${formatMultiplier(cashout)}`);
  }, 1550);
}

function animateGameCards() {
  setInterval(() => {
    elements.gameDynamics.forEach((node) => {
      const type = node.getAttribute("data-dynamic");
      if (type === "players") {
        node.textContent = `${formatTokens(randomInt(450, 1600))} players`;
      } else {
        node.textContent = `${formatTokens(randomInt(18000, 78000))} JT volume`;
      }
    });
  }, 2100);
}

function wireEvents() {
  elements.placeBetBtn.addEventListener("click", queueBet);
  elements.cashoutBtn.addEventListener("click", () => attemptCashout("manual"));

  document.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "b") queueBet();
    if (event.key.toLowerCase() === "c") attemptCashout("manual");
  });

  window.addEventListener("resize", () => {
    drawCrashCanvas();
  });
}

function seedInitialFeed() {
  pushFeed("System booted: fake market stream online");
  pushFeed("Welcome to JABUL Crash demo");
  pushFeed("Tip: Press B to place and C to cash out");
}

function init() {
  updateWalletUI();
  updateQueuedLabel();
  updateRoundStatsUI();
  renderHistory();
  bumpTicker();
  wireEvents();
  seedInitialFeed();
  setupSpaceParticles();
  drawSpaceFrame();
  drawCrashCanvas();
  simulateLiveFeed();
  animateGameCards();
  startCountdown(6);
}

init();
