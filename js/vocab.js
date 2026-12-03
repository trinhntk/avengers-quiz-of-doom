// ============================================================================
// vocab.js — detects vocabulary words inside narrative text, underlines them,
// shows a click-to-reveal definition card, and keeps a small persistent
// "Word Codex" of words the student has saved (localStorage, wrapped in
// try/catch since private-browsing modes can block it).
// ============================================================================
import { VOCABULARY } from "../data/vocabulary.js";
import { audio } from "./audio.js";

const CODEX_KEY = "avengers_quiz_of_doom_codex_v1";

// surfaceForm (lowercase) -> vocabulary entry
const FORM_INDEX = new Map();
VOCABULARY.forEach((entry) => {
  entry.forms.forEach((f) => FORM_INDEX.set(f.toLowerCase(), entry));
});

// One combined regex, longest forms first so "travelers" matches before "travel".
const ALL_FORMS = [...FORM_INDEX.keys()].sort((a, b) => b.length - a.length);
const WORD_PATTERN = new RegExp(`\\b(${ALL_FORMS.map(escapeRe).join("|")})\\b`, "gi");

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Turns plain narrative text into HTML with recognized words wrapped in a
// clickable, underlined <span>. Safe to use on any plain-text dialogue line.
export function renderWithVocab(text) {
  if (!text) return "";
  let result = "";
  let lastIndex = 0;
  WORD_PATTERN.lastIndex = 0;
  let m;
  while ((m = WORD_PATTERN.exec(text)) !== null) {
    result += escapeHtml(text.slice(lastIndex, m.index));
    const surface = m[0];
    const key = surface.toLowerCase();
    result += `<span class="vocab-word" data-key="${key}">${escapeHtml(surface)}</span>`;
    lastIndex = m.index + surface.length;
  }
  result += escapeHtml(text.slice(lastIndex));
  return result;
}

// ---------------------------------------------------------------------------
// Tooltip popup — one shared element, repositioned/refilled on each click.
// ---------------------------------------------------------------------------
let tooltipEl = null;

function ensureTooltip() {
  if (tooltipEl) return tooltipEl;
  tooltipEl = document.createElement("div");
  tooltipEl.id = "vocab-tooltip";
  tooltipEl.className = "vocab-tooltip hidden";
  document.body.appendChild(tooltipEl);
  document.addEventListener("click", (e) => {
    if (!tooltipEl.contains(e.target) && !e.target.classList.contains("vocab-word")) {
      hideTooltip();
    }
  });
  return tooltipEl;
}

function hideTooltip() {
  if (tooltipEl) tooltipEl.classList.add("hidden");
}

function showTooltip(anchorEl, key) {
  const entry = FORM_INDEX.get(key);
  if (!entry) return;
  const el = ensureTooltip();
  const saved = isSaved(key);
  el.innerHTML = `
    <div class="vocab-tooltip-title">${escapeHtml(capitalize(key))} <span class="vocab-pos">${escapeHtml(entry.pos)}</span></div>
    <div class="vocab-vi">${escapeHtml(entry.vi)}</div>
    <div class="vocab-en">${escapeHtml(entry.en)}</div>
    <button class="vocab-save-btn" data-key="${key}">${saved ? "✓ Saved to the Word Codex" : "☆ Click to save to the Word Codex"}</button>
  `;
  el.classList.remove("hidden");

  const rect = anchorEl.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  let left = rect.left + rect.width / 2 - elRect.width / 2;
  left = Math.max(10, Math.min(left, window.innerWidth - elRect.width - 10));
  let top = rect.top - elRect.height - 10;
  if (top < 10) top = rect.bottom + 10;
  el.style.left = `${left}px`;
  el.style.top = `${top}px`;

  el.querySelector(".vocab-save-btn").onclick = (ev) => {
    ev.stopPropagation();
    audio.playClick();
    saveToCodex(key);
    ev.currentTarget.textContent = "✓ Saved to the Word Codex";
  };
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Call once at startup — attaches a single delegated click listener.
export function initVocabInteractions() {
  document.addEventListener("click", (e) => {
    const target = e.target.closest(".vocab-word");
    if (!target) return;
    e.stopPropagation();
    showTooltip(target, target.dataset.key);
  });
}

// ---------------------------------------------------------------------------
// Word Codex persistence
// ---------------------------------------------------------------------------
function loadCodex() {
  try {
    const raw = localStorage.getItem(CODEX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveCodexList(list) {
  try {
    localStorage.setItem(CODEX_KEY, JSON.stringify(list));
  } catch (e) {
    // localStorage unavailable — saved words just won't persist this session
  }
}

export function isSaved(key) {
  return loadCodex().includes(key);
}

export function saveToCodex(key) {
  const list = loadCodex();
  if (!list.includes(key)) {
    list.push(key);
    saveCodexList(list);
  }
}

export function removeFromCodex(key) {
  saveCodexList(loadCodex().filter((k) => k !== key));
}

export function getCodexEntries() {
  return loadCodex()
    .map((key) => ({ key, ...FORM_INDEX.get(key) }))
    .filter((e) => e.pos); // drop any stale keys from an older word list
}
