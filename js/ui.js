// ============================================================================
// ui.js — all 2D HUD / menu / question-panel DOM logic. Three.js never
// appears here; this module only talks to the DOM and calls back into
// battle.js / main.js through callback functions passed in.
// ============================================================================
import { HEROES } from "./characters.js";
import { audio } from "./audio.js";
import { renderWithVocab, getCodexEntries, removeFromCodex } from "./vocab.js";

const screens = [
  "screen-loading", "screen-select", "screen-teacher", "screen-timemachine", "screen-stage-intro",
  "screen-defeat", "screen-victory", "screen-ending",
];

export function showScreen(id) {
  screens.forEach((s) => {
    const el = document.getElementById(s);
    if (!el) return;
    el.classList.toggle("hidden", s !== id);
  });
}

export function hideAllScreens() {
  screens.forEach((s) => document.getElementById(s)?.classList.add("hidden"));
}

// ---------------------------------------------------------------------------
// Character select
// ---------------------------------------------------------------------------
export function initCharacterSelect({ onHover, onSelect, onStartGame, onTeacherMode }) {
  const container = document.getElementById("hero-cards");
  container.innerHTML = "";
  let selectedId = null;

  Object.values(HEROES).forEach((hero) => {
    const card = document.createElement("div");
    card.className = "hero-card";
    card.innerHTML = `
      <div class="swatch" style="background:${hero.color}"></div>
      <div class="hero-card-name">${hero.name}</div>
      <div class="hero-card-move">${hero.move}</div>
    `;
    card.addEventListener("mouseenter", () => onHover?.(hero.id));
    card.addEventListener("click", () => {
      container.querySelectorAll(".hero-card").forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      selectedId = hero.id;
      onSelect?.(hero.id);
      updateStartButton();
    });
    container.appendChild(card);
  });

  const nameInput = document.getElementById("student-name");
  const startBtn = document.getElementById("btn-start-game");

  function updateStartButton() {
    const hasName = nameInput.value.trim().length > 0;
    const ready = hasName && selectedId;
    startBtn.disabled = !ready;
    startBtn.textContent = ready ? "Start Battle!" : (selectedId ? "Enter your name" : "Choose a hero to start");
  }
  nameInput.addEventListener("input", updateStartButton);
  updateStartButton();

  startBtn.onclick = () => {
    audio.unlock();
    audio.playClick();
    onStartGame?.(selectedId, nameInput.value.trim() || "Student");
  };

  // Teacher mode: press "T" while on the select screen
  const teacherHandler = (e) => {
    if (e.key.toLowerCase() === "t" && !document.getElementById("screen-select").classList.contains("hidden")) {
      onTeacherMode?.();
    }
  };
  document.addEventListener("keydown", teacherHandler);
}

export function initTeacherMode(stageList, onJump, onBack) {
  const container = document.getElementById("teacher-stage-list");
  container.innerHTML = "";
  stageList.forEach((stage, i) => {
    const btn = document.createElement("button");
    btn.className = "teacher-stage-btn";
    btn.textContent = `Stage ${i + 1}: ${stage.villainName}`;
    btn.onclick = () => onJump(i);
    container.appendChild(btn);
  });
  document.getElementById("btn-teacher-back").onclick = onBack;
}

// ---------------------------------------------------------------------------
// Time machine intro — shown once, right before Stage 1
// ---------------------------------------------------------------------------
export function showTimeMachineIntro({ text, onContinue }) {
  document.getElementById("timemachine-text").innerHTML = renderWithVocab(text);
  showScreen("screen-timemachine");
  document.getElementById("btn-step-inside").onclick = () => { audio.playClick(); onContinue?.(); };
}

// ---------------------------------------------------------------------------
// Word Codex — a small saved-vocabulary book the student can reopen anytime
// ---------------------------------------------------------------------------
function renderCodexList() {
  const entries = getCodexEntries();
  const list = document.getElementById("codex-list");
  if (entries.length === 0) {
    list.innerHTML = `<p class="codex-empty">No words saved yet. Click any underlined word in the story to learn and save it here!</p>`;
    return;
  }
  list.innerHTML = entries
    .map(
      (e) => `
      <div class="codex-entry" data-key="${e.key}">
        <div class="codex-entry-main">
          <div class="codex-entry-title">${e.key.charAt(0).toUpperCase() + e.key.slice(1)} <span class="vocab-pos">${e.pos}</span></div>
          <div class="vocab-vi">${e.vi}</div>
          <div class="vocab-en">${e.en}</div>
        </div>
        <button class="codex-remove-btn" data-key="${e.key}" title="Remove">✕</button>
      </div>`
    )
    .join("");
  list.querySelectorAll(".codex-remove-btn").forEach((btn) => {
    btn.onclick = () => { removeFromCodex(btn.dataset.key); audio.playClick(); renderCodexList(); };
  });
}

export function initCodexButtons() {
  const modal = document.getElementById("codex-modal");
  const openModal = () => { renderCodexList(); modal.classList.remove("hidden"); audio.playClick(); };
  const closeModal = () => modal.classList.add("hidden");
  document.querySelectorAll(".btn-open-codex").forEach((btn) => btn.addEventListener("click", openModal));
  document.getElementById("btn-close-codex").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
}

// ---------------------------------------------------------------------------
// Stage intro
// ---------------------------------------------------------------------------
export function showStageIntro({ stageNum, totalStages, villainName, line, onBegin }) {
  document.getElementById("intro-stage-label").textContent = `STAGE ${stageNum}/${totalStages}`;
  document.getElementById("intro-villain-name").textContent = villainName;
  document.getElementById("intro-villain-line").innerHTML = `"${renderWithVocab(line)}"`;
  showScreen("screen-stage-intro");
  const btn = document.getElementById("btn-begin-battle");
  btn.onclick = () => { audio.playClick(); onBegin?.(); };
}

// ---------------------------------------------------------------------------
// HUD
// ---------------------------------------------------------------------------
export function setHUDVisible(visible) {
  document.getElementById("hud").classList.toggle("hidden", !visible);
}

export function setQuestionPanelVisible(visible) {
  document.getElementById("question-panel").classList.toggle("hidden", !visible);
}

export function initHUDStatic({ heroName, heroColor, villainName, stageNum, totalStages, onMuteToggle, onFullscreen }) {
  document.getElementById("hud-hero-name").textContent = heroName;
  document.getElementById("hud-villain-name").textContent = villainName;
  document.getElementById("hud-hero-portrait").style.background = heroColor;
  document.getElementById("hud-stage-indicator").textContent = `STAGE ${stageNum}/${totalStages}`;

  const muteBtn = document.getElementById("btn-mute");
  muteBtn.onclick = () => {
    const muted = audio.toggleMute();
    muteBtn.textContent = muted ? "🔇" : "🔊";
    onMuteToggle?.(muted);
  };
  document.getElementById("btn-fullscreen").onclick = () => {
    audio.playClick();
    onFullscreen?.();
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.();
  };
}

export function renderHearts(lives, maxLives = 3) {
  const el = document.getElementById("hud-hearts");
  el.innerHTML = "";
  for (let i = 0; i < maxLives; i++) {
    const span = document.createElement("span");
    span.className = "heart" + (i >= lives ? " lost" : "");
    span.textContent = "♥";
    el.appendChild(span);
  }
}

export function updateHPBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const fill = document.getElementById("hud-hp-fill");
  fill.style.width = `${pct}%`;
  let color = "#2ecc71";
  if (pct <= 30) color = "#e74c3c";
  else if (pct <= 65) color = "#f1c40f";
  fill.style.backgroundColor = color;
  document.getElementById("hud-hp-text").textContent = `${Math.max(0, Math.round(hp))}/${maxHp}`;
}

export function showCombo(multiplier) {
  const el = document.getElementById("hud-combo");
  if (multiplier >= 2) {
    el.textContent = `COMBO x${multiplier}!`;
    el.classList.remove("hidden");
  } else {
    el.classList.add("hidden");
  }
}

export function setBossTimerVisible(visible) {
  document.getElementById("boss-timer").classList.toggle("hidden", !visible);
}

export function updateBossTimer(secondsLeft, totalSeconds) {
  const ring = document.getElementById("timer-ring-fg");
  const circumference = 100.5;
  const pct = Math.max(0, secondsLeft / totalSeconds);
  ring.style.strokeDashoffset = `${circumference * (1 - pct)}`;
  document.getElementById("timer-number").textContent = Math.max(0, Math.ceil(secondsLeft));
}

// ---------------------------------------------------------------------------
// Question panel
// ---------------------------------------------------------------------------
let currentQuestionHandlers = [];

function clearOptionHandlers() {
  currentQuestionHandlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
  currentQuestionHandlers = [];
}

// Call this when a question is abandoned without an answer click (e.g. the
// boss phase-2 timer running out) so stray key/click handlers don't fire late.
export function cancelCurrentQuestion() {
  clearOptionHandlers();
}

export function showQuestion(questionObj, onAnswer) {
  setQuestionPanelVisible(true);
  document.getElementById("explain-box").classList.add("hidden");
  document.getElementById("question-text").textContent = questionObj.q;

  // Shuffle options while tracking the correct index
  const indices = [0, 1, 2, 3];
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const shuffledOptions = indices.map((idx) => questionObj.options[idx]);
  const correctShuffledIndex = indices.indexOf(questionObj.answer);

  const buttons = Array.from(document.querySelectorAll(".option-btn"));
  clearOptionHandlers();
  buttons.forEach((btn, i) => {
    btn.querySelector(".opt-text").textContent = shuffledOptions[i];
    btn.classList.remove("correct", "wrong");
    btn.disabled = false;
  });

  let answered = false;
  function handleAnswer(chosenIndex) {
    if (answered) return;
    answered = true;
    document.removeEventListener("keydown", keyHandler);
    const isCorrect = chosenIndex === correctShuffledIndex;
    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === correctShuffledIndex) btn.classList.add("correct");
      else if (i === chosenIndex && !isCorrect) btn.classList.add("wrong");
    });
    if (!isCorrect) {
      const explainBox = document.getElementById("explain-box");
      document.getElementById("explain-text").textContent = questionObj.explain || "";
      explainBox.classList.remove("hidden");
      document.getElementById("btn-next-question").onclick = () => {
        audio.playClick();
        onAnswer(isCorrect);
      };
    } else {
      // brief pause so the player sees the green highlight, then continue
      setTimeout(() => onAnswer(isCorrect), 650);
    }
  }

  buttons.forEach((btn, i) => {
    const fn = () => handleAnswer(i);
    btn.addEventListener("click", fn);
    currentQuestionHandlers.push({ el: btn, type: "click", fn });
  });

  function keyHandler(e) {
    const map = { a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 };
    const key = e.key.toLowerCase();
    if (map[key] !== undefined) handleAnswer(map[key]);
  }
  document.addEventListener("keydown", keyHandler);
  currentQuestionHandlers.push({ el: document, type: "keydown", fn: keyHandler });
}

// ---------------------------------------------------------------------------
// Victory / Defeat / Ending
// ---------------------------------------------------------------------------
export function showVictory({ villainLine, starCount, onNext, isFinalBoss }) {
  document.getElementById("victory-villain-line").innerHTML = `"${renderWithVocab(villainLine)}"`;
  const stars = document.querySelectorAll("#victory-stars .star");
  stars.forEach((s, i) => s.classList.toggle("lit", i < starCount));
  const btn = document.getElementById("btn-next-stage");
  btn.textContent = isFinalBoss ? "Continue ▶" : "Next Battle ▶";
  showScreen("screen-victory");
  btn.onclick = () => { audio.playClick(); onNext?.(); };
}

export function showDefeat({ villainLine, onRetry }) {
  document.getElementById("defeat-villain-line").innerHTML = `"${renderWithVocab(villainLine)}"`;
  showScreen("screen-defeat");
  document.getElementById("btn-retry-stage").onclick = () => { audio.playClick(); onRetry?.(); };
}

export function showEnding({ studentName, heroName, score, correctCount, wrongCount, totalStars, timeString, onPlayAgain }) {
  document.getElementById("ending-stats").innerHTML = `
    <div>Student: <b>${studentName}</b></div>
    <div>Hero: <b>${heroName}</b></div>
    <div>Score: <b>${score}</b></div>
    <div>Correct answers: <b>${correctCount}</b> &nbsp; Wrong answers: <b>${wrongCount}</b></div>
    <div>Total stars: <b>${totalStars} / 15</b></div>
    <div>Time played: <b>${timeString}</b></div>
  `;
  showScreen("screen-ending");
  document.getElementById("btn-play-again").onclick = () => { audio.playClick(); onPlayAgain?.(); };
}

export function flashComboOrAny() { /* reserved for future use */ }
