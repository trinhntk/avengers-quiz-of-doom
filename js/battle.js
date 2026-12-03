// ============================================================================
// battle.js — game state machine: stages, HP, lives, combo, question flow,
// scoring and localStorage persistence. This module knows nothing about
// Three.js directly; it calls out through "sceneHooks" (provided by main.js)
// whenever something needs to happen visually, and uses ui.js for all DOM/HUD.
// ============================================================================
import { QUESTIONS } from "../data/questions.js";
import { HEROES, VILLAINS } from "./characters.js";
import * as ui from "./ui.js";
import { audio } from "./audio.js";

const MAX_LIVES = 3;
const BOSS_TIMER_SECONDS = 20;
const SAVE_KEY = "avengers_quiz_of_doom_save_v1";

// Shown once, right before Stage 1 — sets up the "chrono-rift machine"
// premise: the team travels through dimensional rifts to chase Doom.
export const TIME_MACHINE_INTRO =
  "The multiverse is fracturing. Doctor Doom has stolen an ancient device and torn open a rift between worlds — now every universe hangs in the balance. The Avengers built one last machine, bold and untested, to chase him through the chaos. Step inside, traveler. On the other side of that rift, a villain is waiting.";

export const STAGE_CONFIG = [
  {
    villainId: "loki", questionsKey: "stage1",
    arenaName: "Rift One: The Golden Palace",
    openingLine: "So, the rift finally spat out a mortal. Welcome to my realm, little traveler — let's play a little game, shall we?",
    defeatLine: "Impressive, for a mortal. I yield, for now... but this is far from over.",
  },
  {
    villainId: "redskull", questionsKey: "stage2",
    arenaName: "Rift Two: The HYDRA Base",
    openingLine: "Another traveler through the rift. HYDRA thrives in every universe it touches — welcome to your doom.",
    defeatLine: "This is not the end of HYDRA! We thrive even in defeat!",
  },
  {
    villainId: "ultron", questionsKey: "stage3",
    arenaName: "Rift Three: The Floating Steel City",
    openingLine: "A visitor through the rift. How delightfully obsolete you already are.",
    defeatLine: "There are no strings on me... not even in this foolish, fractured universe.",
  },
  {
    villainId: "thanos", questionsKey: "stage4",
    arenaName: "Rift Four: The Ruined Purple World",
    openingLine: "You crossed the rift to stop the inevitable? Bold. Foolish. But bold.",
    defeatLine: "I don't regret it. Perhaps... I am not as inevitable as I believed.",
  },
  {
    villainId: "doom", questionsKey: "boss",
    arenaName: "Final Rift: Doom's Dark Castle",
    openingLine: "So the rift brings me an untested little challenger. I am Victor Von Doom, ruler of every world I touch.",
    defeatLine: "Impossible! Doom does NOT yield... to a mortal student!",
  },
];

function shuffledIndices(length) {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export class BattleManager {
  constructor(sceneHooks) {
    this.sceneHooks = sceneHooks; // supplied by main.js, see main.js for shape
    this.heroId = null;
    this.studentName = "Student";
    this.stageIndex = 0;
    this.lives = MAX_LIVES;
    this.villainHP = 0;
    this.villainMaxHP = 0;
    this.comboStreak = 0;
    this.questionQueue = [];
    this.bossPhase2 = false;
    this.bossTimerId = null;
    this.bossTimeLeft = BOSS_TIMER_SECONDS;

    // run-wide stats
    this.totalScore = 0;
    this.totalCorrect = 0;
    this.totalWrong = 0;
    this.starsPerStage = [];
    this.startTime = null;
  }

  setHero(heroId, studentName) {
    this.heroId = heroId;
    this.studentName = studentName;
    this.startTime = Date.now();
    this.totalScore = 0;
    this.totalCorrect = 0;
    this.totalWrong = 0;
    this.starsPerStage = [];
  }

  getStageConfig(index) {
    return STAGE_CONFIG[index];
  }

  getHero() {
    return HEROES[this.heroId];
  }

  // Shown once per run, right after hero selection — sets up the
  // time-machine / multiverse premise before Stage 1 begins.
  beginJourney() {
    ui.showTimeMachineIntro({
      text: TIME_MACHINE_INTRO,
      onContinue: () => this.enterStage(0),
    });
  }

  // ---- stage lifecycle --------------------------------------------------
  // Shows the villain's opening-line screen first; the "Begin Battle!"
  // button then calls startStage() to actually set up HP/lives/questions.
  enterStage(index) {
    const cfg = STAGE_CONFIG[index];
    const villainDef = VILLAINS[cfg.villainId];
    ui.setHUDVisible(false);
    ui.setQuestionPanelVisible(false);
    this.sceneHooks.loadStage(cfg, this.heroId); // arena + hero + villain visible behind the intro text
    ui.showStageIntro({
      stageNum: index + 1,
      totalStages: STAGE_CONFIG.length,
      villainName: villainDef.name,
      line: cfg.openingLine,
      onBegin: () => this.startStage(index),
    });
  }

  startStage(index) {
    ui.hideAllScreens();
    this.stageIndex = index;
    const cfg = STAGE_CONFIG[index];
    const villainDef = VILLAINS[cfg.villainId];
    this.villainMaxHP = villainDef.hp;
    this.villainHP = villainDef.hp;
    this.correctNeeded = villainDef.correctNeeded;
    this.damagePerCorrect = this.villainMaxHP / this.correctNeeded;
    this.lives = MAX_LIVES;
    this.comboStreak = 0;
    this.bossPhase2 = false;
    this.isBossStage = cfg.villainId === "doom";
    this._buildQuestionQueue(cfg.questionsKey);

    this.sceneHooks.loadStage(cfg, this.heroId);
    ui.setHUDVisible(true);
    ui.initHUDStatic({
      heroName: this.getHero().name,
      heroColor: this.getHero().color,
      villainName: villainDef.name,
      stageNum: index + 1,
      totalStages: STAGE_CONFIG.length,
      onFullscreen: () => {},
    });
    ui.renderHearts(this.lives, MAX_LIVES);
    ui.updateHPBar(this.villainHP, this.villainMaxHP);
    ui.showCombo(0);
    ui.setBossTimerVisible(false);

    audio.startMusic(false);
    this._askNextQuestion();
  }

  retryStage() {
    this.startStage(this.stageIndex);
  }

  _buildQuestionQueue(key) {
    const pool = QUESTIONS[key] || [];
    this.questionPool = pool;
    this.questionQueue = shuffledIndices(pool.length);
  }

  _nextQuestionFromQueue() {
    if (this.questionQueue.length === 0) {
      this.questionQueue = shuffledIndices(this.questionPool.length);
    }
    const idx = this.questionQueue.pop();
    return this.questionPool[idx];
  }

  _askNextQuestion() {
    ui.setQuestionPanelVisible(true);
    const q = this._nextQuestionFromQueue();
    this.currentQuestion = q;
    if (this.isBossStage && this.bossPhase2) {
      this._startBossTimer();
    } else {
      ui.setBossTimerVisible(false);
    }
    ui.showQuestion(q, (isCorrect) => this._onAnswer(isCorrect));
  }

  _startBossTimer() {
    ui.setBossTimerVisible(true);
    this.bossTimeLeft = BOSS_TIMER_SECONDS;
    ui.updateBossTimer(this.bossTimeLeft, BOSS_TIMER_SECONDS);
    this._clearBossTimer();
    this.bossTimerId = setInterval(() => {
      this.bossTimeLeft -= 1;
      ui.updateBossTimer(this.bossTimeLeft, BOSS_TIMER_SECONDS);
      if (this.bossTimeLeft <= 0) {
        this._clearBossTimer();
        ui.setBossTimerVisible(false);
        this._forceTimeoutAsWrong();
      }
    }, 1000);
  }

  _clearBossTimer() {
    if (this.bossTimerId) {
      clearInterval(this.bossTimerId);
      this.bossTimerId = null;
    }
  }

  _forceTimeoutAsWrong() {
    // Treat running out of time exactly like a wrong answer, but we must
    // simulate the UI path since the player never clicked an option.
    ui.cancelCurrentQuestion();
    ui.setQuestionPanelVisible(false);
    this._applyWrongAnswer(true);
  }

  // ---- answer handling ----------------------------------------------
  _onAnswer(isCorrect) {
    this._clearBossTimer();
    ui.setBossTimerVisible(false);
    if (isCorrect) this._applyCorrectAnswer();
    else this._applyWrongAnswer(false);
  }

  _applyCorrectAnswer() {
    this.comboStreak += 1;
    this.totalCorrect += 1;
    const comboActive = this.comboStreak >= 2;
    let damage = this.damagePerCorrect * (comboActive ? 1.2 : 1);
    damage = Math.min(damage, this.villainHP);
    this.villainHP = Math.max(0, this.villainHP - damage);
    this.totalScore += Math.round(100 * (comboActive ? 1.2 : 1));

    audio.playCorrect();
    audio.playAttack(this.heroId);
    ui.showCombo(this.comboStreak);
    ui.setQuestionPanelVisible(false);

    this.sceneHooks.heroAttack(comboActive, () => {
      ui.updateHPBar(this.villainHP, this.villainMaxHP);
      this.sceneHooks.showFloatingDamage(Math.round(damage), "dmg");
      this.sceneHooks.showFloatingCorrect();
      this.sceneHooks.villainHitReaction();

      if (this.isBossStage && !this.bossPhase2 && this.villainHP <= this.villainMaxHP * 0.5) {
        this.bossPhase2 = true;
        this.sceneHooks.setBossPhase2(true);
        audio.setMusicFast(true);
      }

      if (this.villainHP <= 0) {
        this._onVillainDefeated();
      } else {
        setTimeout(() => this._askNextQuestion(), 450);
      }
    });
  }

  _applyWrongAnswer(wasTimeout) {
    this.comboStreak = 0;
    this.totalWrong += 1;
    this.lives -= 1;
    audio.playWrong();
    ui.renderHearts(this.lives, MAX_LIVES);
    ui.showCombo(0);
    this.sceneHooks.shakeScreen();
    this.sceneHooks.heroHitReaction();
    audio.playHit();

    const proceed = () => {
      if (this.lives <= 0) {
        this._onHeroDefeated();
      } else {
        this._askNextQuestion();
      }
    };

    if (wasTimeout) {
      setTimeout(proceed, 700);
    } else {
      // ui.showQuestion already showed the explain box + Next button which
      // called _onAnswer; proceed immediately once that happens.
      proceed();
    }
  }

  _onVillainDefeated() {
    this._clearBossTimer();
    audio.stopMusic();
    audio.playVillainDown();
    ui.setQuestionPanelVisible(false);
    ui.setBossTimerVisible(false);
    const cfg = STAGE_CONFIG[this.stageIndex];

    this.sceneHooks.villainDeath(() => {
      ui.setHUDVisible(false);
      const starCount = this.lives === 3 ? 3 : this.lives === 2 ? 2 : 1;
      this.starsPerStage[this.stageIndex] = starCount;
      this.totalScore += starCount * 50;
      this._saveProgress();

      const isFinalBoss = this.stageIndex === STAGE_CONFIG.length - 1;
      if (isFinalBoss) {
        audio.playVictory();
        this.sceneHooks.playFireworks();
        setTimeout(() => this._showFinalEnding(), 1200);
      } else {
        audio.playVictory();
        ui.showVictory({
          villainLine: cfg.defeatLine,
          starCount,
          isFinalBoss: false,
          onNext: () => this.enterStage(this.stageIndex + 1),
        });
      }
    });
  }

  _onHeroDefeated() {
    this._clearBossTimer();
    audio.stopMusic();
    audio.playDefeat();
    ui.setQuestionPanelVisible(false);
    ui.setBossTimerVisible(false);
    ui.setHUDVisible(false);
    const cfg = STAGE_CONFIG[this.stageIndex];
    ui.showDefeat({
      villainLine: `You are no match for me, ${VILLAINS[cfg.villainId].name} laughs.`,
      onRetry: () => this.retryStage(),
    });
  }

  _showFinalEnding() {
    const totalStars = this.starsPerStage.reduce((a, b) => a + b, 0);
    const elapsedMs = Date.now() - this.startTime;
    const totalSeconds = Math.floor(elapsedMs / 1000);
    const mm = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const ss = String(totalSeconds % 60).padStart(2, "0");

    this._saveProgress(true);

    ui.showEnding({
      studentName: this.studentName,
      heroName: this.getHero().name,
      score: this.totalScore,
      correctCount: this.totalCorrect,
      wrongCount: this.totalWrong,
      totalStars,
      timeString: `${mm}:${ss}`,
      onPlayAgain: () => this.sceneHooks.restartGame(),
    });
  }

  // ---- persistence ----------------------------------------------------
  _saveProgress(finished = false) {
    try {
      const data = {
        studentName: this.studentName,
        heroId: this.heroId,
        bestScore: this.totalScore,
        lastStageCleared: finished ? STAGE_CONFIG.length : this.stageIndex,
        updatedAt: Date.now(),
      };
      const prevRaw = localStorage.getItem(SAVE_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw);
        if (prev.bestScore > data.bestScore) data.bestScore = prev.bestScore;
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {
      // localStorage unavailable (e.g. privacy mode) — ignore silently
    }
  }

  static loadSavedBestScore() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }
}
