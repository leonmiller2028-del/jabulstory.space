import {
  addChatMessage,
  ensureChatSeeded,
  formatClock,
  getChatMessages,
  getCurrentUser,
  getSimulatedOnlineUsers,
  initSiteChrome,
  initSpaceBackground,
  setTickerText,
  showToast,
  startBotChat
} from "./common.js";

const elements = {
  tickerText: document.querySelector("#tickerText"),
  chatMessages: document.querySelector("#chatMessages"),
  chatForm: document.querySelector("#chatForm"),
  chatInput: document.querySelector("#chatInput"),
  chatHint: document.querySelector("#chatHint"),
  onlineList: document.querySelector("#onlineList"),
  chatOnlineCount: document.querySelector("#chatOnlineCount"),
  chatTotalCount: document.querySelector("#chatTotalCount"),
  moodLabel: document.querySelector("#moodLabel"),
  bigCallout: document.querySelector("#bigCallout")
};

const moods = ["Bullish", "Nervy", "Moon mode", "Chill", "All-in energy"];

function renderMessages(scrollToBottom = false) {
  const messages = getChatMessages();
  elements.chatMessages.innerHTML = "";

  messages.forEach((entry) => {
    const item = document.createElement("li");
    item.className = "chat-item";

    const header = document.createElement("header");
    const author = document.createElement("span");
    author.className = `author ${entry.isBot ? "bot" : ""}`.trim();
    author.textContent = entry.author;

    const time = document.createElement("span");
    time.className = "time";
    time.textContent = formatClock(entry.createdAt);

    header.append(author, time);

    const body = document.createElement("p");
    body.textContent = entry.text;

    item.append(header, body);
    elements.chatMessages.append(item);
  });

  elements.chatTotalCount.textContent = `${messages.length}`;
  if (scrollToBottom) {
    elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
  }
}

function renderOnlineUsers() {
  const users = getSimulatedOnlineUsers();
  elements.onlineList.innerHTML = "";
  users.forEach((name) => {
    const item = document.createElement("li");
    item.className = "feed-item";
    item.innerHTML = `<span>${name}</span><span class="time">online</span>`;
    elements.onlineList.append(item);
  });

  elements.chatOnlineCount.textContent = `${users.length + 120}`;
}

function updateMoodPanel() {
  elements.moodLabel.textContent = moods[Math.floor(Math.random() * moods.length)];
  elements.bigCallout.textContent = `${(Math.random() * 11 + 1.2).toFixed(2)}x`;
}

function updateHint() {
  const user = getCurrentUser();
  elements.chatHint.textContent = user
    ? `You are chatting as ${user.username}.`
    : "Sign in on Account page to send chat messages.";
}

function submitMessage(event) {
  event.preventDefault();
  const user = getCurrentUser();

  if (!user) {
    showToast("Sign in to chat with other players.", "bad");
    return;
  }

  const text = elements.chatInput.value.trim();
  if (!text) return;

  addChatMessage({
    author: user.username,
    text,
    isBot: false
  });

  elements.chatInput.value = "";
  renderMessages(true);
}

function wireEvents() {
  elements.chatForm.addEventListener("submit", submitMessage);
  window.addEventListener("jabulstory:chat-updated", () => renderMessages(true));
  window.addEventListener("jabulstory:auth-updated", () => {
    updateHint();
    renderOnlineUsers();
  });
}

function init() {
  initSiteChrome();
  initSpaceBackground();
  ensureChatSeeded();
  wireEvents();

  setTickerText(elements.tickerText, "Community chat is live across pages");
  renderMessages(true);
  renderOnlineUsers();
  updateMoodPanel();
  updateHint();

  setInterval(renderOnlineUsers, 4500);
  setInterval(updateMoodPanel, 3800);
  startBotChat(() => renderMessages(true));
}

init();
