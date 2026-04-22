import { CARDS, QUESTIONS } from "./data.js";

const STORAGE_KEYS = {
  users: "wordwise_users",
  session: "wordwise_session",
};

const state = {
  authMode: "signin",
  currentUser: null,
  cardIdx: 0,
  cardFlipped: false,
  qIdx: 0,
  qScore: 0,
  qCorrect: 0,
  qSpeedBonus: 0,
  qTimeLeft: 15,
  qTimer: null,
  qAnswered: false,
};

const el = {
  pages: document.querySelectorAll(".page"),
  topbar: document.getElementById("topbar"),
  topbarStreak: document.getElementById("topbar-streak"),
  titleStartBtn: document.getElementById("btn-title-start"),
  titleSigninBtn: document.getElementById("btn-title-signin"),
  authTitle: document.getElementById("auth-title"),
  authSub: document.getElementById("auth-sub"),
  authForm: document.getElementById("auth-form"),
  authNameRow: document.getElementById("auth-name-row"),
  authName: document.getElementById("auth-name"),
  authEmail: document.getElementById("auth-email"),
  authPassword: document.getElementById("auth-password"),
  authError: document.getElementById("auth-error"),
  authSubmit: document.getElementById("auth-submit"),
  authToggle: document.getElementById("auth-toggle"),
  authBackBtn: document.getElementById("btn-auth-back"),
  startIntroBtn: document.getElementById("btn-start-intro"),
  introBackBtn: document.getElementById("btn-intro-back"),
  flipInner: document.getElementById("flip-inner"),
  cardCounter: document.getElementById("card-ctr"),
  cardFront: document.getElementById("cf-front"),
  cardBack: document.getElementById("cf-back"),
  cardDots: document.getElementById("cdots"),
  prevCardBtn: document.getElementById("btn-prev"),
  nextCardBtn: document.getElementById("btn-next"),
  qNum: document.getElementById("q-num"),
  qProgFill: document.getElementById("qprog-fill"),
  ptsLine: document.getElementById("pts-line"),
  timerVal: document.getElementById("timer-val"),
  timerPill: document.getElementById("timer-pill"),
  options: document.getElementById("opts"),
  feedback: document.getElementById("fb"),
  nextQBtn: document.getElementById("next-q-btn"),
  resPts: document.getElementById("res-pts"),
  resAcc: document.getElementById("res-acc"),
  resSpeed: document.getElementById("res-speed"),
  resAcc2: document.getElementById("res-acc2"),
  resultHomeBtn: document.getElementById("btn-res-home"),
  logoutBtn: document.getElementById("btn-logout"),
  shareBtn: document.getElementById("share-btn"),
};

function loadUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.users);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function getSessionEmail() {
  return localStorage.getItem(STORAGE_KEYS.session);
}

function setSessionEmail(email) {
  localStorage.setItem(STORAGE_KEYS.session, email);
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.session);
}

function setTopbarVisible(visible) {
  el.topbar.classList.toggle("hidden", !visible);
  if (visible && state.currentUser) {
    el.topbarStreak.textContent = `Hi, ${state.currentUser.name}`;
  }
}

function setAuthMode(mode) {
  state.authMode = mode;
  const isRegister = mode === "register";
  el.authTitle.textContent = isRegister ? "Create account" : "Sign in";
  el.authSub.textContent = isRegister ? "Create your Wordwise login." : "Welcome back to Wordwise.";
  el.authSubmit.textContent = isRegister ? "Create account" : "Sign in";
  el.authToggle.textContent = isRegister ? "Already have an account? Sign in" : "Need an account? Create one";
  el.authNameRow.classList.toggle("hidden", !isRegister);
  el.authError.textContent = "";
}

function showAuthedHome() {
  setTopbarVisible(true);
  showPage("pg-home");
}

function signOut() {
  clearSession();
  state.currentUser = null;
  setTopbarVisible(false);
  showPage("pg-title");
}

function showPage(id) {
  el.pages.forEach((page) => page.classList.remove("show"));
  document.getElementById(id)?.classList.add("show");
}

function renderCard() {
  const card = CARDS[state.cardIdx];
  state.cardFlipped = false;
  el.flipInner.classList.remove("flipped");
  el.cardCounter.textContent = `CARD ${state.cardIdx + 1} OF ${CARDS.length}`;

  el.cardFront.innerHTML = `
    <div class="cf-tag">WORD 2 OF 3</div>
    <div class="cf-word">${card.frontWord}</div>
    ${card.frontPhon ? `<div class="cf-phon">${card.frontPhon}</div>` : ""}
    ${card.frontPos ? `<span class="cf-pos">${card.frontPos}</span>` : ""}
    <div class="cf-tap">tap to reveal →</div>
  `;

  el.cardBack.innerHTML = `
    <div class="cf-lbl">${card.backLbl}</div>
    ${card.backPhonBig ? `<div class="cf-phon-big">${card.backPhonBig}</div>` : ""}
    <div class="cf-text">${card.backText}</div>
    ${card.backEx ? `<div class="cf-ex">${card.backEx}</div>` : ""}
  `;

  el.cardDots.innerHTML = "";
  CARDS.forEach((_, idx) => {
    const dot = document.createElement("div");
    dot.className = `cdot${idx === state.cardIdx ? " on" : idx < state.cardIdx ? " past" : ""}`;
    el.cardDots.appendChild(dot);
  });

  el.prevCardBtn.disabled = state.cardIdx === 0;
  el.nextCardBtn.textContent = state.cardIdx === CARDS.length - 1 ? "Start quiz →" : "next →";
}

function startQuiz() {
  state.qIdx = 0;
  state.qScore = 0;
  state.qCorrect = 0;
  state.qSpeedBonus = 0;
  showPage("pg-quiz");
  renderQuestion();
}

function updateTimer() {
  el.timerVal.textContent = String(state.qTimeLeft);
  el.timerPill.className = `timer-pill${state.qTimeLeft <= 5 ? " hot" : ""}`;
}

function pointsForTime(seconds) {
  if (seconds >= 12) return 100;
  if (seconds >= 9) return 80;
  if (seconds >= 6) return 60;
  if (seconds >= 3) return 40;
  return 20;
}

function timeUp() {
  state.qAnswered = true;
  const current = QUESTIONS[state.qIdx];
  const buttons = el.options.querySelectorAll(".opt");
  if (buttons[current.ans]) {
    buttons[current.ans].className = "opt show-right";
  }
  el.feedback.textContent = "Time's up! The highlighted sentence was the best fit.";
  el.feedback.className = "fb no";
  el.nextQBtn.classList.add("show");
}

function pickAnswer(index) {
  if (state.qAnswered) return;
  state.qAnswered = true;
  clearInterval(state.qTimer);

  const current = QUESTIONS[state.qIdx];
  const buttons = el.options.querySelectorAll(".opt");

  if (index === current.ans) {
    buttons[index].className = "opt right";
    state.qCorrect += 1;
    const pts = pointsForTime(state.qTimeLeft);
    state.qScore += pts;
    state.qSpeedBonus += pts - 20;
    el.ptsLine.textContent = `+${pts} pts`;
    el.feedback.textContent = state.qTimeLeft >= 10 ? "Fast and right - great instinct!" : "Correct!";
    el.feedback.className = "fb ok";
  } else {
    buttons[index].className = "opt wrong";
    buttons[current.ans].className = "opt show-right";
    el.feedback.textContent = "Not quite - the highlighted sentence is the most natural fit.";
    el.feedback.className = "fb no";
  }

  el.nextQBtn.classList.add("show");
}

function renderQuestion() {
  state.qAnswered = false;
  clearInterval(state.qTimer);
  state.qTimeLeft = 15;

  const current = QUESTIONS[state.qIdx];
  el.qNum.textContent = String(state.qIdx + 1);
  el.qProgFill.style.width = `${((state.qIdx + 1) / QUESTIONS.length) * 100}%`;
  el.ptsLine.textContent = "";
  el.feedback.className = "fb";
  el.feedback.textContent = "";
  el.nextQBtn.classList.remove("show");
  el.nextQBtn.textContent = state.qIdx < QUESTIONS.length - 1 ? "Next →" : "See results →";
  updateTimer();

  el.options.innerHTML = "";
  current.opts.forEach((option, idx) => {
    const btn = document.createElement("button");
    btn.className = "opt";
    btn.textContent = option;
    btn.addEventListener("click", () => pickAnswer(idx));
    el.options.appendChild(btn);
  });

  state.qTimer = setInterval(() => {
    state.qTimeLeft -= 1;
    updateTimer();
    if (state.qTimeLeft <= 0) {
      clearInterval(state.qTimer);
      if (!state.qAnswered) timeUp();
    }
  }, 1000);
}

function showResult() {
  clearInterval(state.qTimer);
  const accuracyBonus = state.qCorrect * 10;
  const total = state.qScore + accuracyBonus;
  el.resPts.textContent = String(total);
  el.resAcc.textContent = `${state.qCorrect} / ${QUESTIONS.length} correct`;
  el.resSpeed.textContent = `+${state.qSpeedBonus}`;
  el.resAcc2.textContent = `+${accuracyBonus}`;
  showPage("pg-result");
}

function wireEvents() {
  el.titleStartBtn.addEventListener("click", () => {
    setAuthMode("register");
    showPage("pg-auth");
  });

  el.titleSigninBtn.addEventListener("click", () => {
    setAuthMode("signin");
    showPage("pg-auth");
  });

  el.authBackBtn.addEventListener("click", () => showPage("pg-title"));

  el.authToggle.addEventListener("click", () => {
    setAuthMode(state.authMode === "signin" ? "register" : "signin");
  });

  el.authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    el.authError.textContent = "";

    const email = el.authEmail.value.trim().toLowerCase();
    const password = el.authPassword.value;
    const name = el.authName.value.trim();

    if (!email || !password) {
      el.authError.textContent = "Please enter email and password.";
      return;
    }

    const users = loadUsers();

    if (state.authMode === "register") {
      if (!name) {
        el.authError.textContent = "Please enter your name.";
        return;
      }
      if (users[email]) {
        el.authError.textContent = "An account with this email already exists.";
        return;
      }
      users[email] = { name, password };
      saveUsers(users);
      state.currentUser = users[email];
      setSessionEmail(email);
      showAuthedHome();
      el.authForm.reset();
      return;
    }

    const user = users[email];
    if (!user || user.password !== password) {
      el.authError.textContent = "Invalid email or password.";
      return;
    }

    state.currentUser = user;
    setSessionEmail(email);
    showAuthedHome();
    el.authForm.reset();
  });

  el.startIntroBtn.addEventListener("click", () => {
    if (!state.currentUser) {
      setAuthMode("signin");
      showPage("pg-auth");
      return;
    }
    state.cardIdx = 0;
    renderCard();
    showPage("pg-intro");
  });

  el.introBackBtn.addEventListener("click", () => showPage("pg-home"));

  el.flipInner.addEventListener("click", () => {
    state.cardFlipped = !state.cardFlipped;
    el.flipInner.classList.toggle("flipped", state.cardFlipped);
  });

  el.prevCardBtn.addEventListener("click", () => {
    if (state.cardIdx > 0) {
      state.cardIdx -= 1;
      renderCard();
    }
  });

  el.nextCardBtn.addEventListener("click", () => {
    if (state.cardIdx < CARDS.length - 1) {
      state.cardIdx += 1;
      renderCard();
      return;
    }
    startQuiz();
  });

  el.nextQBtn.addEventListener("click", () => {
    state.qIdx += 1;
    if (state.qIdx >= QUESTIONS.length) {
      showResult();
      return;
    }
    renderQuestion();
  });

  el.resultHomeBtn.addEventListener("click", () => showPage("pg-home"));
  el.logoutBtn.addEventListener("click", signOut);

  el.shareBtn.addEventListener("click", async () => {
    const text = `I scored ${el.resPts.textContent} points on Wordwise!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Wordwise score", text });
        return;
      } catch {
        // Ignore cancel and fallback to clipboard.
      }
    }
    await navigator.clipboard.writeText(text);
    el.shareBtn.textContent = "Copied score!";
    setTimeout(() => {
      el.shareBtn.textContent = "Share my score";
    }, 1400);
  });
}

function init() {
  setAuthMode("signin");
  wireEvents();
  renderCard();
  const sessionEmail = getSessionEmail();
  const users = loadUsers();
  const sessionUser = sessionEmail ? users[sessionEmail] : null;
  if (sessionUser) {
    state.currentUser = sessionUser;
    showAuthedHome();
    return;
  }
  setTopbarVisible(false);
  showPage("pg-title");
}

init();
