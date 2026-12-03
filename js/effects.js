// ============================================================================
// effects.js — particles, screen shake, projectile/ability visuals, and
// floating damage/CORRECT text. Particle counts are capped to keep 60fps.
// ============================================================================
import * as THREE from "three";

const MAX_PARTICLES = 240; // hard cap across all active bursts, for perf
let particlePool = []; // { mesh, velocity, life, maxLife }
let activeEffects = []; // generic timed visual effects: { update(dt) -> bool done }
let shakeState = { t: 0, duration: 0, intensity: 0 };

// ---------------------------------------------------------------------------
// Screen shake (applied by main.js to the camera each frame)
// ---------------------------------------------------------------------------
export function triggerShake(intensity = 0.15, duration = 0.3) {
  shakeState = { t: 0, duration, intensity };
}

export function sampleShake(dt) {
  if (shakeState.t >= shakeState.duration) return new THREE.Vector3();
  shakeState.t += dt;
  const p = 1 - shakeState.t / shakeState.duration;
  const mag = shakeState.intensity * p;
  return new THREE.Vector3(
    (Math.random() * 2 - 1) * mag,
    (Math.random() * 2 - 1) * mag,
    0
  );
}

// ---------------------------------------------------------------------------
// Particle bursts
// ---------------------------------------------------------------------------
function spawnParticle(scene, position, color, velocity, life, size = 0.05) {
  if (particlePool.length >= MAX_PARTICLES) return;
  const geo = new THREE.BoxGeometry(size, size, size);
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.copy(position);
  scene.add(mesh);
  particlePool.push({ mesh, velocity, life, maxLife: life });
}

export function burst(scene, position, color = 0xffcc33, count = 14, speed = 2.2) {
  const n = Math.min(count, MAX_PARTICLES - particlePool.length);
  for (let i = 0; i < n; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;
    const v = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta),
      Math.cos(phi) * 0.8 + 0.4,
      Math.sin(phi) * Math.sin(theta)
    ).multiplyScalar(speed * (0.5 + Math.random() * 0.6));
    spawnParticle(scene, position, color, v, 0.6 + Math.random() * 0.5);
  }
}

export function deathBurst(scene, position, color = 0x99aacc, count = 40) {
  burst(scene, position, color, count, 3.2);
}

export function fireworksBurst(scene, position, colors, count = 60) {
  const n = Math.min(count, MAX_PARTICLES - particlePool.length);
  for (let i = 0; i < n; i++) {
    const c = colors[Math.floor(Math.random() * colors.length)];
    const theta = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 3;
    const v = new THREE.Vector3(Math.cos(theta) * speed, Math.random() * 3 + 1.5, Math.sin(theta) * speed);
    spawnParticle(scene, position, c, v, 1.0 + Math.random() * 0.8, 0.07);
  }
}

function updateParticles(dt, scene) {
  for (let i = particlePool.length - 1; i >= 0; i--) {
    const p = particlePool[i];
    p.life -= dt;
    if (p.life <= 0) {
      scene.remove(p.mesh);
      p.mesh.geometry.dispose();
      p.mesh.material.dispose();
      particlePool.splice(i, 1);
      continue;
    }
    p.velocity.y -= 4.5 * dt; // gravity
    p.mesh.position.addScaledVector(p.velocity, dt);
    p.mesh.material.opacity = Math.max(p.life / p.maxLife, 0);
    p.mesh.rotation.x += dt * 4;
    p.mesh.rotation.y += dt * 3;
  }
}

// ---------------------------------------------------------------------------
// Ability projectile/beam effects per hero. Each returns nothing; it
// registers itself in activeEffects and calls onImpact() once, then cleans
// up after a short tail so update() returns true (= remove).
// ---------------------------------------------------------------------------
function addEffect(fn) { activeEffects.push({ update: fn }); }

function lerpVec(a, b, t) { return a.clone().lerp(b, t); }

export function playHeroAttack(scene, heroId, fromPos, toPos, onImpact) {
  const color = {
    captain: 0x3366dd, ironman: 0x66ccff, thor: 0xfff066,
    blackpanther: 0x9955ee, spiderman: 0xdddddd, strange: 0xff8822,
  }[heroId] || 0xffcc33;

  switch (heroId) {
    case "captain": {
      // shield flies out in an arc then returns
      const geo = new THREE.CylinderGeometry(0.22, 0.22, 0.05, 20);
      const shield = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x3366dd, metalness: 0.5 }));
      shield.rotation.x = Math.PI / 2;
      scene.add(shield);
      let t = 0;
      const dur = 0.9;
      let hit = false;
      addEffect((dt) => {
        t += dt;
        const p = Math.min(t / dur, 1);
        const arcP = p < 0.5 ? p * 2 : (1 - p) * 2;
        const pos = lerpVec(fromPos, toPos, p < 0.5 ? p * 2 : 1);
        if (p >= 0.5) pos.copy(lerpVec(toPos, fromPos, (p - 0.5) * 2));
        pos.y += Math.sin(arcP * Math.PI) * 0.6;
        shield.position.copy(pos);
        shield.rotation.z += dt * 18;
        if (!hit && p >= 0.5) { hit = true; onImpact(); }
        if (p >= 1) { scene.remove(shield); return true; }
        return false;
      });
      break;
    }
    case "thor": {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8), new THREE.MeshStandardMaterial({ color: 0x6b4a2b }));
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.17, 0.17), new THREE.MeshStandardMaterial({ color: 0x888f99, metalness: 0.6 }));
      head.position.y = 0.25;
      const hammer = new THREE.Group();
      hammer.add(handle, head);
      scene.add(hammer);
      let t = 0; const dur = 0.5; let hit = false;
      addEffect((dt) => {
        t += dt;
        const p = Math.min(t / dur, 1);
        hammer.position.copy(lerpVec(fromPos, toPos, p));
        hammer.rotation.z += dt * 22;
        if (!hit && p >= 0.95) {
          hit = true;
          onImpact();
          // lightning bolt flashing down onto villain
          const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.08, 1.6, 5), new THREE.MeshBasicMaterial({ color: 0xffffaa, transparent: true, opacity: 0.95 }));
          bolt.position.copy(toPos).add(new THREE.Vector3(0, 1.2, 0));
          scene.add(bolt);
          let bt = 0;
          addEffect((dt2) => {
            bt += dt2;
            bolt.material.opacity = Math.max(0.95 - bt * 3, 0);
            if (bt > 0.3) { scene.remove(bolt); return true; }
            return false;
          });
        }
        if (p >= 1) { scene.remove(hammer); return true; }
        return false;
      });
      break;
    }
    case "ironman": {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 1, 8), new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.9 }));
      scene.add(beam);
      const dir = toPos.clone().sub(fromPos);
      const len = dir.length();
      let t = 0; const dur = 0.35; let hit = false;
      addEffect((dt) => {
        t += dt;
        const p = Math.min(t / dur, 1);
        beam.scale.y = len * Math.min(p * 3, 1);
        beam.position.copy(fromPos).lerp(toPos, Math.min(p * 3, 1) * 0.5);
        beam.lookAt(toPos);
        beam.rotateX(Math.PI / 2);
        beam.material.opacity = 0.9 * (1 - p * 0.3);
        if (!hit && p > 0.3) { hit = true; onImpact(); }
        if (p >= 1) { scene.remove(beam); return true; }
        return false;
      });
      break;
    }
    case "blackpanther": {
      const streak = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: 0x9955ee, transparent: true, opacity: 0.9 }));
      scene.add(streak);
      let t = 0; const dur = 0.4; let hit = false;
      addEffect((dt) => {
        t += dt;
        const p = Math.min(t / dur, 1);
        streak.position.copy(lerpVec(fromPos, toPos, p));
        streak.material.opacity = 0.9 * (1 - p);
        if (!hit && p >= 0.8) { hit = true; onImpact(); }
        if (p >= 1) { scene.remove(streak); return true; }
        return false;
      });
      break;
    }
    case "spiderman": {
      const web = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), new THREE.MeshBasicMaterial({ color: 0xeeeeee }));
      scene.add(web);
      let t = 0; const dur = 0.5; let hit = false;
      addEffect((dt) => {
        t += dt;
        const p = Math.min(t / dur, 1);
        web.position.copy(lerpVec(fromPos, toPos, p));
        if (!hit && p >= 1) { hit = true; onImpact(); }
        if (p >= 1) { scene.remove(web); return true; }
        return false;
      });
      break;
    }
    case "strange": {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 8, 24), new THREE.MeshBasicMaterial({ color: 0xff8822, transparent: true, opacity: 0.9 }));
      ring.position.copy(fromPos).add(new THREE.Vector3(0, 0.3, 0.3));
      scene.add(ring);
      let t = 0; const dur = 0.7; let hit = false;
      addEffect((dt) => {
        t += dt;
        ring.rotation.z += dt * 10;
        const p = Math.min(t / dur, 1);
        if (p < 0.4) {
          ring.scale.setScalar(1 + p);
        } else {
          const bp = (p - 0.4) / 0.6;
          ring.position.lerpVectors(fromPos.clone().add(new THREE.Vector3(0, 0.3, 0.3)), toPos, bp);
        }
        if (!hit && p >= 0.95) { hit = true; onImpact(); }
        if (p >= 1) { scene.remove(ring); return true; }
        return false;
      });
      break;
    }
    default: {
      onImpact();
    }
  }
  return color;
}

export function updateEffects(dt, scene) {
  updateParticles(dt, scene);
  for (let i = activeEffects.length - 1; i >= 0; i--) {
    const done = activeEffects[i].update(dt);
    if (done) activeEffects.splice(i, 1);
  }
}

export function clearAllEffects(scene) {
  activeEffects = [];
  particlePool.forEach((p) => { scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); });
  particlePool = [];
}

// ---------------------------------------------------------------------------
// Floating DOM text (CORRECT!, damage numbers) — projected from a 3D point.
// ---------------------------------------------------------------------------
export function spawnFloatingTextAt3D(camera, renderer, worldPos, text, className = "") {
  const vector = worldPos.clone().project(camera);
  const rect = renderer.domElement.getBoundingClientRect();
  const x = (vector.x * 0.5 + 0.5) * rect.width + rect.left;
  const y = (-vector.y * 0.5 + 0.5) * rect.height + rect.top;
  spawnFloatingTextAtScreen(x, y, text, className);
}

export function spawnFloatingTextAtScreen(x, y, text, className = "") {
  const layer = document.getElementById("floating-layer");
  if (!layer) return;
  const el = document.createElement("div");
  el.className = `float-text ${className}`;
  el.textContent = text;
  el.style.left = `${x + (Math.random() * 40 - 20)}px`;
  el.style.top = `${y}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function flashScreen(duration = 120) {
  const overlay = document.getElementById("flash-overlay");
  if (!overlay) return;
  overlay.classList.add("active");
  setTimeout(() => overlay.classList.remove("active"), duration);
}
