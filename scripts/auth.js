import {
  createAccount,
  formatTokens,
  getCurrentUser,
  initSiteChrome,
  initSpaceBackground,
  logoutAccount,
  setTickerText,
  showToast,
  signInAccount
} from "./common.js";

const elements = {
  tabSignin: document.querySelector("#tabSignin"),
  tabSignup: document.querySelector("#tabSignup"),
  signinForm: document.querySelector("#signinForm"),
  signupForm: document.querySelector("#signupForm"),
  loginEmail: document.querySelector("#loginEmail"),
  loginPassword: document.querySelector("#loginPassword"),
  signupUsername: document.querySelector("#signupUsername"),
  signupEmail: document.querySelector("#signupEmail"),
  signupPassword: document.querySelector("#signupPassword"),
  signupConfirm: document.querySelector("#signupConfirm"),
  accountInfo: document.querySelector("#accountInfo"),
  tickerText: document.querySelector("#tickerText")
};

function activateTab(name) {
  const isSignup = name === "signup";
  elements.tabSignup.classList.toggle("active", isSignup);
  elements.tabSignin.classList.toggle("active", !isSignup);
  elements.signupForm.classList.toggle("hidden", !isSignup);
  elements.signinForm.classList.toggle("hidden", isSignup);
}

function renderAccountInfo() {
  const user = getCurrentUser();
  elements.accountInfo.innerHTML = "";

  if (!user) {
    const message = document.createElement("p");
    message.className = "hint";
    message.textContent = "No account signed in. Use the forms above to start.";
    elements.accountInfo.append(message);
    return;
  }

  const line1 = document.createElement("p");
  line1.textContent = `Signed in as ${user.username} (${user.email})`;

  const line2 = document.createElement("p");
  line2.className = "hint";
  line2.textContent = `Wallet: ${formatTokens(user.walletBalance)} JT | Profit: ${
    user.walletProfit >= 0 ? "+" : "-"
  }${formatTokens(Math.abs(user.walletProfit))} JT`;

  const actions = document.createElement("div");
  actions.className = "game-actions";

  const goHome = document.createElement("a");
  goHome.href = "/index.html";
  goHome.className = "btn small btn-primary";
  goHome.textContent = "Go to Live Crash";

  const logoutButton = document.createElement("button");
  logoutButton.type = "button";
  logoutButton.className = "btn small ghost";
  logoutButton.textContent = "Logout";
  logoutButton.addEventListener("click", () => {
    logoutAccount();
    showToast("Logged out.");
    renderAccountInfo();
  });

  actions.append(goHome, logoutButton);
  elements.accountInfo.append(line1, line2, actions);
}

function submitSignIn(event) {
  event.preventDefault();
  const email = elements.loginEmail.value.trim();
  const password = elements.loginPassword.value;

  const result = signInAccount({ email, password });
  if (!result.ok) {
    showToast(result.error, "bad");
    return;
  }

  showToast(`Welcome back, ${result.user.username}.`);
  renderAccountInfo();
  setTimeout(() => {
    window.location.href = "/index.html";
  }, 750);
}

function submitSignUp(event) {
  event.preventDefault();
  const username = elements.signupUsername.value.trim();
  const email = elements.signupEmail.value.trim();
  const password = elements.signupPassword.value;
  const confirm = elements.signupConfirm.value;

  if (password !== confirm) {
    showToast("Passwords do not match.", "bad");
    return;
  }

  const result = createAccount({ username, email, password });
  if (!result.ok) {
    showToast(result.error, "bad");
    return;
  }

  showToast(`Account created. Welcome, ${result.user.username}.`);
  renderAccountInfo();
  setTimeout(() => {
    window.location.href = "/index.html";
  }, 850);
}

function wireEvents() {
  elements.tabSignin.addEventListener("click", () => activateTab("signin"));
  elements.tabSignup.addEventListener("click", () => activateTab("signup"));
  elements.signinForm.addEventListener("submit", submitSignIn);
  elements.signupForm.addEventListener("submit", submitSignUp);

  window.addEventListener("hashchange", () => {
    activateTab(window.location.hash === "#signup" ? "signup" : "signin");
  });
  window.addEventListener("jabulstory:auth-updated", renderAccountInfo);
}

function init() {
  initSiteChrome();
  initSpaceBackground();
  setTickerText(elements.tickerText, "Secure your local demo wallet with sign up");

  activateTab(window.location.hash === "#signup" ? "signup" : "signin");
  renderAccountInfo();
  wireEvents();
}

init();
