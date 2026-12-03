// ============================================================================
// main.js — Three.js scene setup and the game loop. This is the integration
// point: it owns the renderer/camera/lights/arena, builds hero & villain
// models for the current stage, and exposes a "sceneHooks" object that
// battle.js calls into whenever something needs to happen visually.
// ============================================================================
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import {
  createHero, createVillain, updateCharacterAnim,
  triggerAttack, triggerHit, triggerDeath,
  VILLAINS,
} from "./characters.js";
import {
  playHeroAttack, updateEffects, clearAllEffects,
  triggerShake, sampleShake, burst, deathBurst, fireworksBurst,
  spawnFloatingTextAt3D, flashScreen,
} from "./effects.js";
import * as ui from "./ui.js";
import { audio } from "./audio.js";
import { BattleManager, STAGE_CONFIG } from "./battle.js";
import { initVocabInteractions } from "./vocab.js";

initVocabInteractions();
ui.initCodexButtons();

// ---------------------------------------------------------------------------
// Renderer / scene / camera
// ---------------------------------------------------------------------------
const canvas = document.getElementById("game-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
// Give the renderer its real on-screen size BEFORE the composer reads it to
// size its internal render targets — otherwise they can be created at 0x0
// (some embedding contexts report window.innerWidth/Height as 0 for a
// moment before first layout) and WebGL logs "Attachment has zero size".
// UnrealBloomPass also builds several half-sized mip render targets, so a
// too-small fallback (e.g. 1x1) still divides down to 0 — use a real
// minimum instead.
const initW = window.innerWidth || canvas.clientWidth || 1280;
const initH = window.innerHeight || canvas.clientHeight || 720;
renderer.setSize(initW, initH);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0e1a);

const camera = new THREE.PerspectiveCamera(45, initW / initH, 0.1, 100);

// Post-processing: a soft bloom makes every glowing accent (eyes, belts,
// weapons) actually bleed light, which reads as far more "cinematic" than
// a flat emissive material alone.
const composer = new EffectComposer(renderer);
composer.setSize(initW, initH);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.6, 0.5, 0.15);
composer.addPass(bloomPass);

function resize() {
  const w = window.innerWidth || canvas.clientWidth || 1280;
  const h = window.innerHeight || canvas.clientHeight || 720;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  composer.setSize(w, h);
  bloomPass.setSize(w, h);
}
window.addEventListener("resize", resize);
resize();

// Lights (re-tinted per arena)
const ambientLight = new THREE.AmbientLight(0x887744, 0.9);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffeeaa, 1.1);
dirLight.position.set(5, 8, 5);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.left = -8;
dirLight.shadow.camera.right = 8;
dirLight.shadow.camera.top = 8;
dirLight.shadow.camera.bottom = -8;
scene.add(dirLight);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.MeshStandardMaterial({ color: 0x998844, roughness: 0.9 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// ---------------------------------------------------------------------------
// Arena visual presets per villain
// ---------------------------------------------------------------------------
const ARENA_VISUALS = {
  loki: { floor: 0x998844, fog: 0x3a5522, ambient: 0x887744, dir: 0xffeeaa },
  redskull: { floor: 0x331515, fog: 0x1a0505, ambient: 0x552222, dir: 0xff5544 },
  ultron: { floor: 0x66748a, fog: 0x3f4a5c, ambient: 0x5566aa, dir: 0xaaccee },
  thanos: { floor: 0x442255, fog: 0x24102f, ambient: 0x553366, dir: 0xcc88ff },
  doom: { floor: 0x11331f, fog: 0x08140d, ambient: 0x224433, dir: 0x44ffaa },
  select: { floor: 0x1a1f33, fog: 0x0a0e1a, ambient: 0x556688, dir: 0xaabbff },
};

function applyArena(key) {
  const v = ARENA_VISUALS[key] || ARENA_VISUALS.select;
  floor.material.color.setHex(v.floor);
  scene.fog = new THREE.FogExp2(v.fog, 0.055);
  scene.background = new THREE.Color(v.fog);
  ambientLight.color.setHex(v.ambient);
  dirLight.color.setHex(v.dir);
}
applyArena("select");

// ---------------------------------------------------------------------------
// Camera presets (select-screen preview vs battle view)
// ---------------------------------------------------------------------------
let cameraMode = "select"; // "select" | "battle"
const CAMERA_PRESETS = {
  select: { pos: new THREE.Vector3(0, 1.6, 3.6), look: new THREE.Vector3(0, 1.1, 0) },
  battle: { pos: new THREE.Vector3(0, 2.3, 5.4), look: new THREE.Vector3(0, 1.0, 0) },
};
let swayT = 0;

// ---------------------------------------------------------------------------
// Live models
// ---------------------------------------------------------------------------
let heroModel = null;
let villainModel = null;
let previewModel = null;

function disposeModel(model) {
  if (!model) return;
  scene.remove(model);
  model.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
      else o.material.dispose();
    }
  });
}

function setPreviewHero(heroId) {
  disposeModel(previewModel);
  previewModel = createHero(heroId);
  previewModel.position.set(0, 0, 0);
  previewModel.userData.baseY = 0;
  scene.add(previewModel);
}

// ---------------------------------------------------------------------------
// sceneHooks — the bridge battle.js uses to trigger 3D/visual behavior
// ---------------------------------------------------------------------------
const HERO_POS = new THREE.Vector3(-1.8, 0, 0);
const VILLAIN_POS = new THREE.Vector3(1.8, 0, 0);

const sceneHooks = {
  loadStage(cfg, heroId) {
    cameraMode = "battle";
    disposeModel(heroModel);
    disposeModel(villainModel);
    disposeModel(previewModel);
    previewModel = null;
    clearAllEffects(scene);
    applyArena(cfg.villainId);

    heroModel = createHero(heroId);
    heroModel.position.copy(HERO_POS);
    heroModel.userData.baseY = 0;
    scene.add(heroModel);

    villainModel = createVillain(cfg.villainId);
    villainModel.position.copy(VILLAIN_POS);
    villainModel.userData.baseY = 0;
    scene.add(villainModel);
  },

  heroAttack(comboActive, onImpact) {
    if (!heroModel || !villainModel) return onImpact();
    triggerAttack(heroModel, 1, 0.5);
    const from = heroModel.position.clone().add(new THREE.Vector3(0, 1.1, 0));
    const to = villainModel.position.clone().add(new THREE.Vector3(0, 1.1, 0));
    playHeroAttack(scene, heroModel.userData.heroId, from, to, () => {
      burst(scene, to, 0xffcc33, comboActive ? 24 : 12, comboActive ? 3 : 2.1);
      onImpact();
    });
  },

  showFloatingDamage(amount, cls) {
    if (!villainModel) return;
    const pos = villainModel.position.clone().add(new THREE.Vector3(0, 2.1, 0));
    spawnFloatingTextAt3D(camera, renderer, pos, `-${amount}`, cls);
  },

  showFloatingCorrect() {
    if (!heroModel) return;
    const pos = heroModel.position.clone().add(new THREE.Vector3(0, 2.1, 0));
    spawnFloatingTextAt3D(camera, renderer, pos, "CORRECT!", "correct");
  },

  villainHitReaction() {
    if (villainModel) triggerHit(villainModel, -1, 0.35);
  },

  shakeScreen() {
    triggerShake(0.12, 0.35);
    flashScreen(140);
  },

  heroHitReaction() {
    if (heroModel) triggerHit(heroModel, 1, 0.35);
    if (villainModel) triggerAttack(villainModel, -1, 0.4);
  },

  setBossPhase2(active) {
    if (!villainModel) return;
    villainModel.userData.phase2 = active;
    const cloak = villainModel.userData.cloak;
    if (cloak) {
      cloak.material.emissive = new THREE.Color(active ? 0x22ff99 : 0x000000);
      cloak.material.emissiveIntensity = active ? 1.1 : 0;
    }
  },

  villainDeath(onDone) {
    if (!villainModel) return onDone();
    const pos = villainModel.position.clone().add(new THREE.Vector3(0, 1, 0));
    const vid = villainModel.userData.villainId;
    triggerDeath(villainModel, 1.4);
    setTimeout(() => deathBurst(scene, pos, 0x99aacc, 44), 550);
    setTimeout(() => {
      disposeModel(villainModel);
      villainModel = null;
      onDone();
    }, 1500);
  },

  playFireworks() {
    const colors = [0xffcc33, 0x3da9ff, 0xff5566, 0x66ff99, 0xdd88ff];
    const center = new THREE.Vector3(0, 3, 0);
    let bursts = 0;
    const doBurst = () => {
      fireworksBurst(scene, center.clone().add(new THREE.Vector3((Math.random() - 0.5) * 3, Math.random() * 1.5, 0)), colors, 55);
      bursts++;
      if (bursts < 5) setTimeout(doBurst, 450);
    };
    doBurst();
  },

  restartGame() {
    window.location.reload();
  },
};

// ---------------------------------------------------------------------------
// Battle manager instance
// ---------------------------------------------------------------------------
const battle = new BattleManager(sceneHooks);
let selectedHeroId = "captain";

// ---------------------------------------------------------------------------
// Screen flow wiring
// ---------------------------------------------------------------------------
function goToSelectScreen() {
  cameraMode = "select";
  disposeModel(heroModel); heroModel = null;
  disposeModel(villainModel); villainModel = null;
  clearAllEffects(scene);
  applyArena("select");
  ui.setHUDVisible(false);
  ui.setQuestionPanelVisible(false);
  ui.showScreen("screen-select");
  setPreviewHero(selectedHeroId);
}

ui.initCharacterSelect({
  onHover: (heroId) => setPreviewHero(heroId),
  onSelect: (heroId) => { selectedHeroId = heroId; setPreviewHero(heroId); },
  onStartGame: (heroId, studentName) => {
    battle.setHero(heroId, studentName);
    battle.beginJourney();
  },
  onTeacherMode: () => {
    ui.showScreen("screen-teacher");
    ui.initTeacherMode(
      STAGE_CONFIG.map((c) => ({ villainName: VILLAINS[c.villainId].name })),
      (index) => {
        battle.setHero(selectedHeroId || "captain", "Teacher Demo");
        battle.enterStage(index);
      },
      () => ui.showScreen("screen-select")
    );
  },
});

// ---------------------------------------------------------------------------
// Free movement — Arrow keys (or the on-screen D-pad) let the player walk
// the hero around its side of the arena. Movement only applies while the
// hero is idle (not mid-attack/hit/death), so it never fights the battle
// animations for control of position.x/z. Letter/number keys are left
// untouched since those are the A/B/C/D and 1-4 answer hotkeys.
// ---------------------------------------------------------------------------
const MOVE_SPEED = 2.6;
const MOVE_BOUNDS = { xMin: -3.2, xMax: -0.6, zMin: -1.7, zMax: 1.7 };
const moveKeys = { up: false, down: false, left: false, right: false };

const ARROW_KEY_MAP = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };

function isTypingInField() {
  const tag = document.activeElement?.tagName;
  return tag === "INPUT" || tag === "TEXTAREA";
}

window.addEventListener("keydown", (e) => {
  if (isTypingInField()) return; // let arrow keys move the text cursor normally
  const dir = ARROW_KEY_MAP[e.key];
  if (dir) { moveKeys[dir] = true; e.preventDefault(); }
});
window.addEventListener("keyup", (e) => {
  if (isTypingInField()) return;
  const dir = ARROW_KEY_MAP[e.key];
  if (dir) { moveKeys[dir] = false; e.preventDefault(); }
});

document.querySelectorAll(".move-btn").forEach((btn) => {
  const dir = btn.dataset.dir;
  const press = (e) => { e.preventDefault(); moveKeys[dir] = true; };
  const release = (e) => { e.preventDefault(); moveKeys[dir] = false; };
  btn.addEventListener("pointerdown", press);
  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointerleave", release);
  btn.addEventListener("pointercancel", release);
});

function updateHeroMovement(dt) {
  if (!heroModel || cameraMode !== "battle") return;
  if (heroModel.userData.anim.kind !== "idle") return; // don't fight attack/hit/death poses

  let dx = 0, dz = 0;
  if (moveKeys.left) dx -= 1;
  if (moveKeys.right) dx += 1;
  if (moveKeys.up) dz -= 1;
  if (moveKeys.down) dz += 1;
  if (dx === 0 && dz === 0) return;

  const len = Math.hypot(dx, dz) || 1;
  heroModel.position.x += (dx / len) * MOVE_SPEED * dt;
  heroModel.position.z += (dz / len) * MOVE_SPEED * dt;
  heroModel.position.x = Math.min(MOVE_BOUNDS.xMax, Math.max(MOVE_BOUNDS.xMin, heroModel.position.x));
  heroModel.position.z = Math.min(MOVE_BOUNDS.zMax, Math.max(MOVE_BOUNDS.zMin, heroModel.position.z));
}

// ---------------------------------------------------------------------------
// Boot sequence
// ---------------------------------------------------------------------------
setTimeout(() => {
  goToSelectScreen();
}, 500);

// ---------------------------------------------------------------------------
// Render loop
// ---------------------------------------------------------------------------
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  swayT += dt;

  if (heroModel) {
    updateHeroMovement(dt);
    updateCharacterAnim(heroModel, dt);
  }
  if (villainModel) {
    updateCharacterAnim(villainModel, dt);
    if (villainModel.userData.phase2 && villainModel.userData.cloak) {
      villainModel.userData.cloak.material.emissiveIntensity = 0.7 + Math.sin(swayT * 6) * 0.5;
    }
  }
  if (previewModel) {
    previewModel.rotation.y += dt * 0.8;
    updateCharacterAnim(previewModel, dt);
  }

  updateEffects(dt, scene);

  const preset = CAMERA_PRESETS[cameraMode];
  const shake = sampleShake(dt);
  const swayX = Math.sin(swayT * 0.4) * 0.12;
  const swayY = Math.sin(swayT * 0.3) * 0.04;
  camera.position.set(preset.pos.x + swayX + shake.x, preset.pos.y + swayY + shake.y, preset.pos.z);
  camera.lookAt(preset.look);

  composer.render();
}
animate();
