const USERS_KEY = "jabulstory-users-v1";
const SESSION_KEY = "jabulstory-session-v1";
const CHAT_KEY = "jabulstory-chat-v1";

const DEFAULT_BALANCE = 12500;

const tickerMessages = [
  "WELCOME TO JABUL CASINO",
  "MULTI-PAGE LIVE DEMO EXPERIENCE",
  "ACCOUNT WALLET SAVED LOCALLY",
  "LIVE CRASH + GAMES + CHAT",
  "FAKE TOKENS ONLY, NO REAL MONEY"
];

const botNames = [
  "NeonShark",
  "CrashLlama",
  "TokenTiger",
  "RouletteRay",
  "MineMaster",
  "LuckyOrbit",
  "ApexPayout",
  "DiceNova"
];

const botMessages = [
  "Who is holding till 10x this round?",
  "Crash just humbled me.",
  "Dice table is heating up.",
  "Need one clean cashout and I am done.",
  "Mines paid huge three rounds ago.",
  "Anyone trying neon roulette tonight?",
  "This lobby feels smooth now.",
  "JABUL balance climbing slowly."
];

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function normalize(value) {
  return String(value || "").trim();
}

function normalizeEmail(value) {
  return normalize(value).toLowerCase();
}

function emitAuthUpdate() {
  window.dispatchEvent(new CustomEvent("jabulstory:auth-updated"));
}

function emitChatUpdate() {
  window.dispatchEvent(new CustomEvent("jabulstory:chat-updated"));
}

function getUsers() {
  return loadJson(USERS_KEY, []);
}

function saveUsers(users) {
  saveJson(USERS_KEY, users);
}

function getSessionId() {
  return loadJson(SESSION_KEY, null);
}

function setSessionId(id) {
  saveJson(SESSION_KEY, id);
  emitAuthUpdate();
}

function userPublicName(user) {
  return user?.username || "Guest";
}

export function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

export function randomInt(min, max) {
  return Math.floor(randomBetween(min, max + 1));
}

export function formatTokens(value) {
  return Math.round(Number(value) || 0).toLocaleString("en-US");
}

export function formatMultiplier(value) {
  return `${Number(value || 1).toFixed(2)}x`;
}

export function formatClock(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function getCurrentUser() {
  const users = getUsers();
  const id = getSessionId();
  return users.find((entry) => entry.id === id) || null;
}

export function isSignedIn() {
  return Boolean(getCurrentUser());
}

export function createAccount({ username, email, password }) {
  const cleanUsername = normalize(username);
  const cleanEmail = normalizeEmail(email);
  const cleanPassword = normalize(password);

  if (cleanUsername.length < 3) {
    return { ok: false, error: "Username must be at least 3 characters." };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
    return { ok: false, error: "Username can only use letters, numbers, and underscores." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: "Please use a valid email address." };
  }
  if (cleanPassword.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }

  const users = getUsers();
  if (users.some((entry) => normalizeEmail(entry.email) === cleanEmail)) {
    return { ok: false, error: "An account with that email already exists." };
  }
  if (users.some((entry) => normalize(entry.username).toLowerCase() === cleanUsername.toLowerCase())) {
    return { ok: false, error: "That username is already taken." };
  }

  const user = {
    id: `usr_${Date.now()}_${randomInt(1000, 9999)}`,
    username: cleanUsername,
    email: cleanEmail,
    password: cleanPassword,
    walletBalance: DEFAULT_BALANCE,
    walletProfit: 0,
    createdAt: Date.now()
  };

  users.push(user);
  saveUsers(users);
  setSessionId(user.id);
  return { ok: true, user };
}

export function signInAccount({ email, password }) {
  const cleanEmail = normalizeEmail(email);
  const cleanPassword = normalize(password);
  const users = getUsers();

  const user = users.find(
    (entry) => normalizeEmail(entry.email) === cleanEmail && normalize(entry.password) === cleanPassword
  );

  if (!user) {
    return { ok: false, error: "Wrong email or password." };
  }

  setSessionId(user.id);
  return { ok: true, user };
}

export function logoutAccount() {
  setSessionId(null);
}

export function updateCurrentUser(mutator) {
  const users = getUsers();
  const id = getSessionId();
  const index = users.findIndex((entry) => entry.id === id);
  if (index === -1) return null;

  const clone = { ...users[index] };
  const nextUser = mutator(clone) || clone;
  users[index] = nextUser;
  saveUsers(users);
  emitAuthUpdate();
  return nextUser;
}

export function setTickerText(element, extraMessage = "") {
  if (!element) return;
  const body = [...tickerMessages];
  if (extraMessage) body.push(extraMessage);
  element.textContent = `${body.join(" • ")} • ${body.join(" • ")} • `;
}

function renderAccountSlot() {
  const slot = document.querySelector("#accountSlot");
  if (!slot) return;

  const user = getCurrentUser();
  slot.innerHTML = "";

  if (!user) {
    const signIn = document.createElement("a");
    signIn.href = "/auth.html";
    signIn.className = "btn small ghost";
    signIn.textContent = "Sign In";

    const signUp = document.createElement("a");
    signUp.href = "/auth.html#signup";
    signUp.className = "btn small btn-primary";
    signUp.textContent = "Sign Up";

    slot.append(signIn, signUp);
    return;
  }

  const wrap = document.createElement("div");
  wrap.className = "account-user";

  const name = document.createElement("span");
  name.className = "account-name";
  name.textContent = userPublicName(user);

  const logout = document.createElement("button");
  logout.type = "button";
  logout.className = "btn small ghost";
  logout.textContent = "Logout";
  logout.addEventListener("click", () => {
    logoutAccount();
    showToast("Signed out successfully.");
  });

  wrap.append(name, logout);
  slot.append(wrap);
}

export function refreshBalanceLabels() {
  const user = getCurrentUser();
  const label = user ? formatTokens(user.walletBalance) : "Guest";
  document.querySelectorAll("[data-balance]").forEach((node) => {
    node.textContent = label;
  });
}

function applyActiveNavState() {
  const currentPage = document.body.dataset.page;
  if (!currentPage) return;

  document.querySelectorAll("[data-nav]").forEach((link) => {
    link.classList.toggle("active", link.getAttribute("data-nav") === currentPage);
  });
}

let chromeBound = false;

export function initSiteChrome() {
  applyActiveNavState();
  renderAccountSlot();
  refreshBalanceLabels();

  if (!chromeBound) {
    chromeBound = true;
    window.addEventListener("jabulstory:auth-updated", () => {
      renderAccountSlot();
      refreshBalanceLabels();
    });
    window.addEventListener("storage", () => {
      renderAccountSlot();
      refreshBalanceLabels();
    });
  }
}

export function showToast(message, tone = "good", duration = 2200) {
  const toast = document.querySelector("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast show ${tone}`;
  window.setTimeout(() => toast.classList.remove("show"), duration);
}

export function initSpaceBackground() {
  const canvas = document.querySelector("#spaceCanvas");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  const particles = [];

  for (let i = 0; i < 85; i += 1) {
    particles.push({
      x: randomBetween(0, window.innerWidth),
      y: randomBetween(0, window.innerHeight),
      size: randomBetween(0.6, 1.9),
      speed: randomBetween(0.05, 0.3),
      alpha: randomBetween(0.2, 0.95)
    });
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.scale(dpr, dpr);
  }

  function frame() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    context.clearRect(0, 0, width, height);

    const glow = context.createRadialGradient(width * 0.2, height * 0.1, 10, width * 0.2, height * 0.1, width * 0.95);
    glow.addColorStop(0, "rgba(47, 158, 255, 0.16)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    particles.forEach((particle) => {
      particle.y -= particle.speed;
      if (particle.y < -5) {
        particle.y = height + 5;
        particle.x = randomBetween(0, width);
      }

      const alphaWave = particle.alpha * (0.45 + Math.sin((performance.now() / 900) * particle.speed) * 0.55);
      context.fillStyle = `rgba(170, 219, 255, ${alphaWave})`;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    });

    requestAnimationFrame(frame);
  }

  resize();
  frame();
  window.addEventListener("resize", resize);
}

export function ensureChatSeeded() {
  const messages = loadJson(CHAT_KEY, []);
  if (messages.length > 0) return;

  const seeded = [
    { id: "seed_1", author: "System", text: "Live chat connected.", isBot: true, createdAt: Date.now() - 1000 * 90 },
    {
      id: "seed_2",
      author: "NeonShark",
      text: "Crash table opening strong tonight.",
      isBot: true,
      createdAt: Date.now() - 1000 * 60
    },
    {
      id: "seed_3",
      author: "LuckyOrbit",
      text: "Anybody chasing high multipliers?",
      isBot: true,
      createdAt: Date.now() - 1000 * 30
    }
  ];

  saveJson(CHAT_KEY, seeded);
}

export function getChatMessages() {
  return loadJson(CHAT_KEY, []);
}

export function addChatMessage({ author, text, isBot = false }) {
  const cleanAuthor = normalize(author) || "Guest";
  const cleanText = normalize(text);
  if (!cleanText) return null;

  const messages = getChatMessages();
  const entry = {
    id: `chat_${Date.now()}_${randomInt(1000, 9999)}`,
    author: cleanAuthor.slice(0, 24),
    text: cleanText.slice(0, 240),
    isBot: Boolean(isBot),
    createdAt: Date.now()
  };

  messages.push(entry);
  const trimmed = messages.slice(-180);
  saveJson(CHAT_KEY, trimmed);
  emitChatUpdate();
  return entry;
}

export function startBotChat(onMessage) {
  const intervalId = window.setInterval(() => {
    if (Math.random() < 0.72) {
      const message = addChatMessage({
        author: botNames[randomInt(0, botNames.length - 1)],
        text: botMessages[randomInt(0, botMessages.length - 1)],
        isBot: true
      });
      if (message && typeof onMessage === "function") onMessage(message);
    }
  }, 4200);

  return () => window.clearInterval(intervalId);
}

export function getSimulatedOnlineUsers() {
  const loggedIn = getCurrentUser();
  const base = [...botNames];
  const users = [];
  const count = randomInt(6, 10);

  while (users.length < count) {
    const candidate = base[randomInt(0, base.length - 1)];
    if (!users.includes(candidate)) users.push(candidate);
  }

  if (loggedIn && !users.includes(loggedIn.username)) {
    users.unshift(loggedIn.username);
  }

  return users;
}
