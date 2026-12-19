"use strict";
/* DESIGN: change these numbers to reshape the system. */
const DESIGN = {
  count: 150,
  maxSpeed: 3.4,
  maxForce: 0.08,
  perception: 55,
  separation: 22,
  weights: { separate: 1.6, align: 1.0, cohere: 0.9, goal: 0.35 },
  lureGain: 2.2,
  scareRadius: 170,
  scareGain: 3,
  keyStep: 10
};

const $ = id => document.getElementById(id);
const canvas = $("sky"), ctx = canvas.getContext("2d");
const slider = $("obedience");
let W = 0, H = 0, paused = false, time = 0, frame = 0;
let youShare = 0;
const lure = { x: 0, y: 0, active: false, scare: false };
const boids = [];
const keysDown = new Set();

function resize() {
  const dpr = window.devicePixelRatio || 1;
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#e8ecef"; ctx.fillRect(0, 0, W, H);
}

function reset() {
  boids.length = 0;
  for (let i = 0; i < DESIGN.count; i++) {
    const a = Math.random() * Math.PI * 2;
    boids.push({ x: Math.random() * W, y: Math.random() * H, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2 });
  }
  youShare = 0;
  ctx.fillStyle = "#e8ecef"; ctx.fillRect(0, 0, W, H);
}

function goal() {
  return { x: W * (0.5 + 0.34 * Math.sin(time * 0.0004)), y: H * (0.5 + 0.3 * Math.sin(time * 0.00063 + 1.3)) };
}

function steer(b, tx, ty) {
  const m = Math.hypot(tx, ty);
  if (m === 0) return [0, 0];
  let fx = (tx / m) * DESIGN.maxSpeed - b.vx, fy = (ty / m) * DESIGN.maxSpeed - b.vy;
  const f = Math.hypot(fx, fy);
  if (f > DESIGN.maxForce) { fx = fx / f * DESIGN.maxForce; fy = fy / f * DESIGN.maxForce; }
  return [fx, fy];
}

function update() {
  const ob = slider.value / 100, g = goal(), D = DESIGN, wt = D.weights;
  const P2 = D.perception ** 2;
  let uSum = 0, oSum = 0;
  for (const b of boids) {
    let sx = 0, sy = 0, ax = 0, ay = 0, cx = 0, cy = 0, n = 0, sn = 0;
    for (const o of boids) {
      if (o === b) continue;
      const dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy;
      if (d2 > P2) continue;
      n++; ax += o.vx; ay += o.vy; cx += o.x; cy += o.y;
      const d = Math.sqrt(d2);
      if (d < D.separation && d > 0) { sx -= dx / d * (1 - d / D.separation); sy -= dy / d * (1 - d / D.separation); sn++; }
    }
    let fx = 0, fy = 0, t;
    if (sn) { t = steer(b, sx, sy); fx += t[0] * wt.separate; fy += t[1] * wt.separate; }
    if (n) {
      t = steer(b, ax / n, ay / n); fx += t[0] * wt.align; fy += t[1] * wt.align;
      t = steer(b, cx / n - b.x, cy / n - b.y); fx += t[0] * wt.cohere; fy += t[1] * wt.cohere;
    }
    t = steer(b, g.x - b.x, g.y - b.y); fx += t[0] * wt.goal; fy += t[1] * wt.goal;
    let ux = 0, uy = 0;
    if (lure.active) {
      const dx = lure.x - b.x, dy = lure.y - b.y, d = Math.hypot(dx, dy);
      if (lure.scare) {
        if (d < D.scareRadius) { t = steer(b, -dx, -dy); const k = D.scareGain * (0.4 + 0.6 * ob); ux = t[0] * k; uy = t[1] * k; }
      } else {
        t = steer(b, dx, dy); ux = t[0] * ob * D.lureGain; uy = t[1] * ob * D.lureGain;
      }
    }
    uSum += Math.hypot(ux, uy); oSum += Math.hypot(fx, fy);
    b.vx += fx + ux; b.vy += fy + uy;
    const s = Math.hypot(b.vx, b.vy);
    if (s > D.maxSpeed) { b.vx = b.vx / s * D.maxSpeed; b.vy = b.vy / s * D.maxSpeed; }
    b.x = (b.x + b.vx + W) % W; b.y = (b.y + b.vy + H) % H;
  }
  const target = lure.active && uSum + oSum > 0 ? uSum / (uSum + oSum) : 0;
  youShare += (target - youShare) * 0.05;
}

function draw() {
  ctx.fillStyle = "rgba(232,236,239,0.22)"; ctx.fillRect(0, 0, W, H);
  const g = goal();
  ctx.strokeStyle = "#2f5d8a"; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
  ctx.beginPath(); ctx.arc(g.x, g.y, 22, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "#161b22";
  for (const b of boids) {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
    ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-5, 3.5); ctx.lineTo(-3, 0); ctx.lineTo(-5, -3.5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  if (lure.active) {
    ctx.fillStyle = "#d8452b"; ctx.beginPath(); ctx.arc(lure.x, lure.y, 6, 0, 7); ctx.fill();
    ctx.strokeStyle = "#d8452b"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lure.x, lure.y, lure.scare ? DESIGN.scareRadius : 16, 0, 7); ctx.stroke();
  }
}

function readout() {
  const you = Math.round(youShare * 100);
  $("youPct").textContent = you + "%"; $("flockPct").textContent = 100 - you + "%";
  $("youBar").style.width = you + "%"; $("flockBar").style.width = 100 - you + "%";
}

function loop(ts) {
  time = ts;
  if (!paused) {
    moveByKeys(); update(); draw();
    if (++frame % 6 === 0) readout();
  }
  requestAnimationFrame(loop);
}

function moveByKeys() {
  let dx = 0, dy = 0;
  if (keysDown.has("ArrowLeft")) dx -= 1;
  if (keysDown.has("ArrowRight")) dx += 1;
  if (keysDown.has("ArrowUp")) dy -= 1;
  if (keysDown.has("ArrowDown")) dy += 1;
  if (!dx && !dy) return;
  if (!lure.active) { lure.x = W / 2; lure.y = H / 2; lure.active = true; }
  lure.x = Math.max(0, Math.min(W, lure.x + dx * DESIGN.keyStep));
  lure.y = Math.max(0, Math.min(H, lure.y + dy * DESIGN.keyStep));
}

function setPaused(p) {
  paused = p; $("pauseBtn").setAttribute("aria-pressed", String(p));
  $("pauseBtn").textContent = p ? "Resume (P)" : "Pause (P)";
}

function pointerPos(e) {
  const r = canvas.getBoundingClientRect();
  lure.x = e.clientX - r.left; lure.y = e.clientY - r.top; lure.active = true;
}
canvas.addEventListener("pointermove", pointerPos);
canvas.addEventListener("pointerdown", e => { pointerPos(e); lure.scare = true; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener("pointerup", e => { lure.scare = false; if (e.pointerType !== "mouse") lure.active = false; });
canvas.addEventListener("pointercancel", () => { lure.scare = false; lure.active = false; });
canvas.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !lure.scare) lure.active = false; });

addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code.startsWith("Arrow")) { e.preventDefault(); keysDown.add(e.code); }
  else if (e.code === "Space" && document.activeElement === canvas) { e.preventDefault(); lure.scare = true; if (!lure.active) { lure.x = W / 2; lure.y = H / 2; lure.active = true; } }
  else if (e.code === "KeyP") setPaused(!paused);
  else if (e.code === "KeyR") reset();
});
addEventListener("keyup", e => {
  keysDown.delete(e.code);
  if (e.code === "Space") lure.scare = false;
});
slider.addEventListener("input", () => { $("obeyOut").textContent = slider.value + "%"; });
$("pauseBtn").addEventListener("click", () => setPaused(!paused));
$("resetBtn").addEventListener("click", reset);
addEventListener("resize", resize);

resize(); reset(); requestAnimationFrame(loop);
