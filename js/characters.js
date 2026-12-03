// ============================================================================
// characters.js — low-poly silhouette hero & villain models built from
// Three.js primitive geometry (box, sphere, cone, capsule, cylinder). Each
// figure is a dark body shape with a glowing neon accent color (eyes, belt,
// signature prop) — an original design language, not a copy of any official
// Marvel costume, logo or likeness.
// ============================================================================
import * as THREE from "three";

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.15, ...opts });
}

function glowMat(color, intensity = 1.2) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.3 });
}

function limb(parent, geometry, material, position) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// A shared base builder: torso (capsule), head (sphere), two arms (capsules),
// two legs (capsules), a glowing belt line, and glowing eyes. Returns the
// group plus references to key parts so animation code can move arms/head/
// weapon independently, and so per-character builders can further decorate it.
function buildBaseFigure({ bodyColor, glowColor, height = 1, addDefaultEyes = true }) {
  const group = new THREE.Group();

  const legGeo = new THREE.CapsuleGeometry(0.14, 0.5 * height, 4, 8);
  const legMat = mat(bodyColor);
  const leftLeg = limb(group, legGeo, legMat, new THREE.Vector3(-0.16, 0.35, 0));
  const rightLeg = limb(group, legGeo, legMat, new THREE.Vector3(0.16, 0.35, 0));

  const torsoGeo = new THREE.CapsuleGeometry(0.32, 0.55 * height, 4, 8);
  const torsoMat = mat(bodyColor);
  const torso = limb(group, torsoGeo, torsoMat, new THREE.Vector3(0, 0.95, 0));

  const beltGeo = new THREE.TorusGeometry(0.33, 0.035, 6, 16);
  const belt = limb(group, beltGeo, glowMat(glowColor, 0.9), new THREE.Vector3(0, 0.68, 0));
  belt.rotation.x = Math.PI / 2;

  const headGeo = new THREE.SphereGeometry(0.26, 12, 10);
  const headMat = mat(bodyColor);
  const head = limb(group, headGeo, headMat, new THREE.Vector3(0, 1.55, 0));

  const armGeo = new THREE.CapsuleGeometry(0.1, 0.45 * height, 4, 8);
  const armMat = mat(bodyColor);
  const armPivotL = new THREE.Group();
  armPivotL.position.set(-0.42, 1.25, 0);
  const armL = limb(armPivotL, armGeo, armMat, new THREE.Vector3(0, -0.24, 0));
  group.add(armPivotL);

  const armPivotR = new THREE.Group();
  armPivotR.position.set(0.42, 1.25, 0);
  const armR = limb(armPivotR, armGeo, armMat, new THREE.Vector3(0, -0.24, 0));
  group.add(armPivotR);

  let eyeL = null, eyeR = null;
  if (addDefaultEyes) {
    const eyeGeo = new THREE.SphereGeometry(0.045, 8, 8);
    eyeL = limb(group, eyeGeo, glowMat(glowColor, 1.6), new THREE.Vector3(-0.09, 1.58, 0.21));
    eyeR = limb(group, eyeGeo, glowMat(glowColor, 1.6), new THREE.Vector3(0.09, 1.58, 0.21));
    eyeL.scale.set(1, 0.7, 0.6);
    eyeR.scale.set(1, 0.7, 0.6);
  }

  group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  return { group, torso, head, belt, armPivotL, armPivotR, leftLeg, rightLeg, eyeL, eyeR };
}

// ---------------------------------------------------------------------------
// HERO BUILDERS
// ---------------------------------------------------------------------------
function buildCaptain() {
  const f = buildBaseFigure({ bodyColor: 0x0a1830, glowColor: 0x3fa0ff, addDefaultEyes: false });
  // glowing visor slit instead of exposed eyes
  const visor = limb(f.group, new THREE.BoxGeometry(0.2, 0.05, 0.05), glowMat(0x3fa0ff, 1.4), new THREE.Vector3(0, 1.58, 0.22));
  // glowing star chest accent
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.14, 5), glowMat(0xffffff, 1.1));
  star.position.set(0, 0.98, 0.3);
  f.group.add(star);
  // shield (round disc on the back)
  const shieldGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.06, 20);
  const shield = new THREE.Mesh(shieldGeo, mat(0x0a1830, { metalness: 0.5 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 6, 20), glowMat(0x3fa0ff, 1.1));
  ring.rotation.x = Math.PI / 2;
  shield.add(ring);
  const starMark = new THREE.Mesh(new THREE.CircleGeometry(0.1, 5), glowMat(0xffffff, 0.9));
  starMark.position.z = 0.04;
  shield.add(starMark);
  shield.rotation.z = Math.PI / 2;
  shield.position.set(-0.5, 1.0, -0.15);
  f.group.add(shield);
  f.weapon = shield;
  f.group.userData.weaponHome = shield.position.clone();
  f.group.userData.glowParts = [visor, star, ring, starMark];
  return f.group;
}

function buildIronMan() {
  const f = buildBaseFigure({ bodyColor: 0x2a0a0a, glowColor: 0xff8833, addDefaultEyes: false });
  const visorL = limb(f.group, new THREE.SphereGeometry(0.045, 8, 8), glowMat(0xffaa44, 1.6), new THREE.Vector3(-0.09, 1.58, 0.21));
  const visorR = limb(f.group, new THREE.SphereGeometry(0.045, 8, 8), glowMat(0xffaa44, 1.6), new THREE.Vector3(0.09, 1.58, 0.21));
  const chest = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), glowMat(0x7fdfff, 1.3));
  chest.position.set(0, 1.05, 0.3);
  f.group.add(chest);
  f.group.userData.glowParts = [chest, visorL, visorR];
  f.weapon = null;
  return f.group;
}

function buildThor() {
  const f = buildBaseFigure({ bodyColor: 0x262b33, glowColor: 0xaee5ff });
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.05), mat(0x3a0f14, { roughness: 0.8 }));
  cape.position.set(0, 1.0, -0.22);
  f.group.add(cape);
  // hammer with a glowing rune band
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8), mat(0x3a2a1a));
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.16), mat(0x44484f, { metalness: 0.6 }));
  head.position.y = 0.23;
  const rune = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.18), glowMat(0xaee5ff, 1.2));
  rune.position.y = 0.23;
  const hammer = new THREE.Group();
  hammer.add(handle, head, rune);
  hammer.position.set(0.55, 1.1, 0);
  hammer.rotation.z = 0.3;
  f.group.add(hammer);
  f.weapon = hammer;
  f.group.userData.weaponHome = hammer.position.clone();
  f.group.userData.glowParts = [f.eyeL, f.eyeR, rune];
  return f.group;
}

function buildBlackPanther() {
  const f = buildBaseFigure({ bodyColor: 0x050507, glowColor: 0xaa55ff });
  [-0.12, 0.12].forEach((x) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 6), mat(0x050507));
    ear.position.set(x, 1.72, 0);
    f.group.add(ear);
  });
  // purple energy lines
  const line = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.015, 4, 16), glowMat(0xaa55ff, 1.1));
  line.rotation.x = Math.PI / 2;
  line.position.y = 0.95;
  f.group.add(line);
  f.weapon = null;
  f.group.userData.claws = true;
  f.group.userData.glowParts = [f.eyeL, f.eyeR, line];
  return f.group;
}

function buildSpiderMan() {
  const f = buildBaseFigure({ bodyColor: 0x3a0609, glowColor: 0xff3344, addDefaultEyes: false });
  const eyeGeo = new THREE.SphereGeometry(0.08, 8, 8);
  const eyes = [-0.09, 0.09].map((x) => {
    const eye = new THREE.Mesh(eyeGeo, glowMat(0xffffff, 0.9));
    eye.position.set(x, 1.58, 0.21);
    eye.scale.set(1, 0.7, 0.6);
    f.group.add(eye);
    return eye;
  });
  // glowing web-line accents across the chest
  [-0.1, 0, 0.1].forEach((offset) => {
    const web = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.5, 0.02), glowMat(0xff3344, 0.8));
    web.position.set(offset, 0.95, 0.3);
    f.group.add(web);
  });
  f.weapon = null;
  f.group.userData.glowParts = eyes;
  return f.group;
}

function buildDoctorStrange() {
  const f = buildBaseFigure({ bodyColor: 0x0a1430, glowColor: 0xff8822 });
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 10, 1, true), mat(0x3a0f14, { side: THREE.DoubleSide }));
  cloak.position.set(0, 1.05, -0.05);
  f.group.add(cloak);
  const amulet = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), glowMat(0xff8822, 1.3));
  amulet.position.set(0, 1.1, 0.33);
  f.group.add(amulet);
  f.group.userData.glowParts = [amulet, f.eyeL, f.eyeR];
  f.weapon = null;
  return f.group;
}

const HERO_BUILDERS = {
  captain: buildCaptain,
  ironman: buildIronMan,
  thor: buildThor,
  blackpanther: buildBlackPanther,
  spiderman: buildSpiderMan,
  strange: buildDoctorStrange,
};

export const HEROES = {
  captain: { name: "Captain America", color: "#3fa0ff", move: "Shield Throw", id: "captain" },
  ironman: { name: "Iron Man", color: "#ff8833", move: "Energy Blast", id: "ironman" },
  thor: { name: "Thor", color: "#aee5ff", move: "Hammer Strike", id: "thor" },
  blackpanther: { name: "Black Panther", color: "#aa55ff", move: "Shadow Claw", id: "blackpanther" },
  spiderman: { name: "Spider-Man", color: "#ff3344", move: "Web Slam", id: "spiderman" },
  strange: { name: "Doctor Strange", color: "#ff8822", move: "Mystic Blast", id: "strange" },
};

// ---------------------------------------------------------------------------
// VILLAIN BUILDERS
// ---------------------------------------------------------------------------
function buildVillainBase({ bodyColor, glowColor, scale = 1, addDefaultEyes = true }) {
  const f = buildBaseFigure({ bodyColor, glowColor, height: scale, addDefaultEyes });
  f.group.scale.setScalar(scale);
  return f;
}

function buildLoki() {
  const f = buildVillainBase({ bodyColor: 0x0a1f10, glowColor: 0xffcc33 });
  const helmet = new THREE.Group();
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xccaa33, { metalness: 0.5 }));
  cap.position.y = 1.58;
  helmet.add(cap);
  [-1, 1].forEach((s) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.4, 6), mat(0xccaa33, { metalness: 0.5 }));
    horn.position.set(s * 0.22, 1.75, -0.05);
    horn.rotation.z = s * 0.35;
    helmet.add(horn);
  });
  f.group.add(helmet);
  const staff = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), mat(0x2a2015));
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), glowMat(0x33cc99, 1));
  gem.position.y = 0.58;
  staff.add(pole);
  staff.add(gem);
  staff.position.set(0.5, 1.1, 0);
  f.group.add(staff);
  f.weapon = staff;
  f.group.userData.glowParts = [f.eyeL, f.eyeR, gem];
  return f.group;
}

function buildRedSkull() {
  const f = buildVillainBase({ bodyColor: 0x1a0d0d, glowColor: 0xff2233, addDefaultEyes: false });
  f.head.material = glowMat(0xdd2233, 0.6);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.2), mat(0x3a0d0d));
  jaw.position.set(0, 1.42, 0.1);
  f.group.add(jaw);
  f.weapon = null;
  f.group.userData.glowParts = [f.head];
  return f.group;
}

function buildUltron() {
  const f = buildVillainBase({ bodyColor: 0x2a2f36, glowColor: 0xff2222, addDefaultEyes: false });
  f.head.material = mat(0x2a2f36, { metalness: 0.7, roughness: 0.25 });
  f.head.geometry = new THREE.BoxGeometry(0.4, 0.4, 0.4);
  const eyes = [-0.09, 0.09].map((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), glowMat(0xff2222, 1.6));
    eye.position.set(x, 1.56, 0.2);
    f.group.add(eye);
    return eye;
  });
  f.torso.geometry = new THREE.BoxGeometry(0.6, 0.75, 0.4);
  f.weapon = null;
  f.group.userData.glowParts = eyes;
  return f.group;
}

function buildThanos() {
  const f = buildVillainBase({ bodyColor: 0x2a1a3d, glowColor: 0xffcc33, scale: 1.35 });
  f.head.material = mat(0x2a1a3d, { roughness: 0.4 });
  f.head.geometry = new THREE.SphereGeometry(0.3, 10, 8);
  const gauntlet = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mat(0x332815, { metalness: 0.6 }));
  gauntlet.position.copy(f.armPivotR.position).add(new THREE.Vector3(0, -0.5, 0));
  f.group.add(gauntlet);
  const gems = [0xff3333, 0xff8822, 0x33cc99, 0x3377ee, 0xaa33cc, 0xeeee33];
  const gemMeshes = gems.map((c, i) => {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.035), glowMat(c, 1));
    const a = (i / gems.length) * Math.PI * 2;
    gem.position.set(Math.cos(a) * 0.14, -0.5 + Math.sin(a) * 0.05, 0.1 + Math.sin(a) * 0.05);
    f.armPivotR.add(gem);
    return gem;
  });
  f.weapon = null;
  f.group.userData.glowParts = [f.eyeL, f.eyeR, ...gemMeshes];
  return f.group;
}

function buildDoom() {
  const f = buildVillainBase({ bodyColor: 0x0a1510, glowColor: 0x33ffaa, scale: 1.3, addDefaultEyes: false });
  f.head.material = mat(0x1a2420, { metalness: 0.6, roughness: 0.3 });
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 12, 1, true), mat(0x0a1510, { side: THREE.DoubleSide }));
  cloak.position.set(0, 1.05, -0.08);
  f.group.add(cloak);
  f.group.userData.cloak = cloak;
  const maskGlowL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), glowMat(0x33ffaa, 1.3));
  const maskGlowR = maskGlowL.clone();
  maskGlowL.position.set(-0.09, 1.57, 0.2);
  maskGlowR.position.set(0.09, 1.57, 0.2);
  f.group.add(maskGlowL, maskGlowR);
  f.group.userData.glowParts = [maskGlowL, maskGlowR];
  f.weapon = null;
  return f.group;
}

const VILLAIN_BUILDERS = {
  loki: buildLoki,
  redskull: buildRedSkull,
  ultron: buildUltron,
  thanos: buildThanos,
  doom: buildDoom,
};

export const VILLAINS = {
  loki: { name: "Loki", id: "loki", hp: 100, correctNeeded: 4 },
  redskull: { name: "Red Skull", id: "redskull", hp: 100, correctNeeded: 5 },
  ultron: { name: "Ultron", id: "ultron", hp: 100, correctNeeded: 5 },
  thanos: { name: "Thanos", id: "thanos", hp: 150, correctNeeded: 6 },
  doom: { name: "Doctor Doom", id: "doom", hp: 250, correctNeeded: 8 },
};

export function createHero(id) {
  const builder = HERO_BUILDERS[id] || HERO_BUILDERS.captain;
  const model = builder();
  model.userData.type = "hero";
  model.userData.heroId = id;
  model.userData.anim = { kind: "idle", t: Math.random() * 10 };
  model.userData.baseY = 0;
  return model;
}

export function createVillain(id) {
  const builder = VILLAIN_BUILDERS[id] || VILLAIN_BUILDERS.loki;
  const model = builder();
  model.userData.type = "villain";
  model.userData.villainId = id;
  model.userData.anim = { kind: "idle", t: Math.random() * 10 };
  model.userData.baseY = 0;
  return model;
}

// ---------------------------------------------------------------------------
// ANIMATION UPDATE — called every frame from main.js for hero + villain
// ---------------------------------------------------------------------------
export function updateCharacterAnim(model, dt) {
  if (!model) return;
  const a = model.userData.anim;
  a.t += dt;

  // gentle glow pulsing for arc-reactor / amulet style parts
  const glowParts = model.userData.glowParts;
  if (glowParts) {
    const pulse = 1 + Math.sin(a.t * 4) * 0.3;
    glowParts.forEach((p) => { if (p.material) p.material.emissiveIntensity = 1.1 * pulse; });
  }

  switch (a.kind) {
    case "idle": {
      model.position.y = model.userData.baseY + Math.sin(a.t * 2.2) * 0.035;
      model.rotation.y = Math.sin(a.t * 0.5) * 0.04;
      break;
    }
    case "attack": {
      const dur = a.duration || 0.6;
      const p = Math.min(a.t / dur, 1);
      const swing = Math.sin(p * Math.PI);
      model.position.y = model.userData.baseY + swing * 0.08;
      model.rotation.y = (model.userData.facing || 1) * swing * 0.25;
      model.position.x = (model.userData.baseX || 0) + (model.userData.facing || 1) * swing * 0.25;
      if (p >= 1) { a.kind = "idle"; a.t = 0; model.position.x = model.userData.baseX || 0; }
      break;
    }
    case "hit": {
      const dur = a.duration || 0.35;
      const p = Math.min(a.t / dur, 1);
      const recoil = Math.sin(p * Math.PI);
      model.position.x = (model.userData.baseX || 0) - (model.userData.facing || 1) * recoil * 0.18;
      model.traverse((o) => {
        if (o.isMesh && o.material && o.material.color) {
          if (!o.userData.origColor) o.userData.origColor = o.material.color.clone();
          o.material.color.copy(o.userData.origColor).lerp(new THREE.Color(0xff2222), recoil * 0.75);
        }
      });
      if (p >= 1) {
        a.kind = "idle"; a.t = 0; model.position.x = model.userData.baseX || 0;
        model.traverse((o) => { if (o.isMesh && o.userData.origColor) o.material.color.copy(o.userData.origColor); });
      }
      break;
    }
    case "death": {
      const dur = a.duration || 1.4;
      const p = Math.min(a.t / dur, 1);
      model.rotation.x = p * (Math.PI / 2.1);
      model.position.y = model.userData.baseY - p * 0.3;
      const s = 1 - p * 0.9;
      model.scale.setScalar((model.userData.baseScale || 1) * Math.max(s, 0.1));
      model.traverse((o) => { if (o.isMesh) o.material.transparent = true, o.material.opacity = 1 - p; });
      break;
    }
    case "victoryPose": {
      model.position.y = model.userData.baseY + Math.abs(Math.sin(a.t * 3)) * 0.12;
      break;
    }
  }
}

export function triggerAttack(model, facing = 1, duration = 0.6) {
  model.userData.baseX = model.position.x;
  model.userData.facing = facing;
  model.userData.anim = { kind: "attack", t: 0, duration };
}

export function triggerHit(model, facing = -1, duration = 0.35) {
  model.userData.baseX = model.position.x;
  model.userData.facing = facing;
  model.userData.anim = { kind: "hit", t: 0, duration };
}

export function triggerDeath(model, duration = 1.4) {
  model.userData.baseScale = model.scale.x;
  model.userData.anim = { kind: "death", t: 0, duration };
}

export function triggerVictoryPose(model) {
  model.userData.anim = { kind: "victoryPose", t: 0 };
}

export function resetIdle(model) {
  model.userData.anim = { kind: "idle", t: 0 };
  model.rotation.set(0, 0, 0);
  model.scale.setScalar(model.userData.baseScale || model.scale.x);
  model.traverse((o) => { if (o.isMesh) { o.material.transparent = false; o.material.opacity = 1; } });
}
