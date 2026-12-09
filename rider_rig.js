// Shred The Slopes: 3D human rider (avatar) rig on a 2D canvas.
// Drop-in replacement for rider_rig.js. Call drawRig(ctx, x, y, unit, riderState) or drawRider(...).
// Optional state fields supported automatically:
//   r.face (bool)   -> preview pose: goggles on forehead, skis resting on shoulder, idle breathing
//   r.turn (-1..1)  -> progressive carving turn (falls back to r.lean automatically)
//   r.brake (bool|0..1) -> sideways hockey-stop brake in held turn direction
//   r.tuck (bool|0..1)  -> forward aerodynamic speed tuck (also blends with r.crouch)
// Optional main menu helper: drawMenuTrio(ctx, centerX, baseY, unit, [0, 1, 2])

const AVATARS = [
  {
    name: 'Racer',
    gender: 'female',
    skin: '#d99b72',
    hair: '#f3cf65',
    hairStyle: 'long_straight',
    headgear: 'headband',
    helmet: '#ff2e93', // Kept for UI compatibility (headband / signature color)
    stripe: '#ffe600',
    goggleFrame: '#ff2e93',
    goggleLensA: '#ff6ec7',
    goggleLensB: '#ffd54f',
    goggleStrap: '#1e3a8a',
    accent: '#00e5ff',
    style: 'aero',
    stats: { speed: 6, turn: 3, trick: 3, boost: 3 },
    mult: { speed: 1.12, turn: 1.0, trick: 1.0, boost: 1.0 },
  },
  {
    name: 'Carver',
    gender: 'male',
    skin: '#f0c3a0',
    hair: '#5a3821',
    hairStyle: 'windswept',
    headgear: 'none',
    helmet: '#1e88e5',
    stripe: '#ffeb3b',
    goggleFrame: '#1565c0',
    goggleLensA: '#00e5ff',
    goggleLensB: '#00e676',
    goggleStrap: '#ffeb3b',
    accent: '#ffeb3b',
    style: 'helmet',
    stats: { speed: 3, turn: 6, trick: 3, boost: 3 },
    mult: { speed: 1.0, turn: 1.12, trick: 1.0, boost: 1.0 },
  },
  {
    name: 'Booster',
    gender: 'female',
    skin: '#7c4a2d',
    hair: '#17151a',
    hairStyle: 'long_wavy',
    headgear: 'beanie',
    helmet: '#ff1744',
    stripe: '#ffd600',
    goggleFrame: '#ffd600',
    goggleLensA: '#ff5252',
    goggleLensB: '#ffab00',
    goggleStrap: '#212121',
    accent: '#ff4081',
    style: 'visor',
    stats: { speed: 3, turn: 3, trick: 3, boost: 6 },
    mult: { speed: 1.0, turn: 1.0, trick: 1.0, boost: 1.12 },
  },
  {
    name: 'Trickster',
    gender: 'male',
    skin: '#c88a63',
    hair: '#e6dec8',
    hairStyle: 'quiff',
    headgear: 'beanie',
    helmet: '#7c4dff',
    stripe: '#00e676',
    goggleFrame: '#7c4dff',
    goggleLensA: '#d500f9',
    goggleLensB: '#00e5ff',
    goggleStrap: '#111111',
    accent: '#00e676',
    style: 'beanie',
    stats: { speed: 3, turn: 3, trick: 6, boost: 3 },
    mult: { speed: 1.0, turn: 1.0, trick: 1.12, boost: 1.0 },
  },
  {
    name: 'Powder',
    gender: 'female',
    skin: '#f5ccb0',
    hair: '#c94a26',
    hairStyle: 'long_flow',
    headgear: 'headband',
    helmet: '#00bcd4',
    stripe: '#ff4fa3',
    goggleFrame: '#00e5ff',
    goggleLensA: '#ff4081',
    goggleLensB: '#18ffff',
    goggleStrap: '#ff4081',
    accent: '#ff4fa3',
    style: 'mohawk',
    stats: { speed: 4, turn: 5, trick: 4, boost: 4 },
    mult: { speed: 1.04, turn: 1.08, trick: 1.04, boost: 1.04 },
  },
  {
    name: 'Rocket',
    gender: 'male',
    skin: '#b57247',
    hair: '#221a17',
    hairStyle: 'spiky',
    headgear: 'none',
    helmet: '#ff6d00',
    stripe: '#2979ff',
    goggleFrame: '#ff6d00',
    goggleLensA: '#ff1744',
    goggleLensB: '#ffd600',
    goggleStrap: '#1a237e',
    accent: '#2979ff',
    style: 'aero',
    stats: { speed: 5, turn: 4, trick: 4, boost: 5 },
    mult: { speed: 1.08, turn: 1.04, trick: 1.04, boost: 1.08 },
  },
  {
    name: 'Frost',
    gender: 'female',
    skin: '#f4d3c1',
    hair: '#e9eff7',
    hairStyle: 'long_straight',
    headgear: 'headband',
    helmet: '#ec407a',
    stripe: '#40c4ff',
    goggleFrame: '#ffffff',
    goggleLensA: '#00b0ff',
    goggleLensB: '#f50057',
    goggleStrap: '#ec407a',
    accent: '#40c4ff',
    style: 'hood',
    stats: { speed: 4, turn: 5, trick: 5, boost: 5 },
    mult: { speed: 1.04, turn: 1.08, trick: 1.08, boost: 1.08 },
  },
  {
    name: 'Ace',
    gender: 'male',
    skin: '#5e3622',
    hair: '#141416',
    hairStyle: 'fade',
    headgear: 'none',
    helmet: '#18181b',
    stripe: '#ffd600',
    goggleFrame: '#ffd600',
    goggleLensA: '#ffab00',
    goggleLensB: '#00e5ff',
    goggleStrap: '#18181b',
    accent: '#00e5ff',
    style: 'visor',
    stats: { speed: 6, turn: 6, trick: 6, boost: 5 },
    mult: { speed: 1.12, turn: 1.12, trick: 1.12, boost: 1.08 },
  },
];

// First four avatars are free; the rest are bought in the shop with trick points.
const AVATAR_COST = [0, 0, 0, 0, 300, 600, 900, 1200];

const OUTFITS = [
  { name: 'Shred', jacket: '#ff2e93', pants: '#1d4ed8', trim: '#ffe600', price: 0 },
  { name: 'Retro Red', jacket: '#e51c23', pants: '#00a859', trim: '#fff3cd', price: 10 },
  { name: 'Cream Vintage', jacket: '#ff5c8a', pants: '#00acc1', trim: '#fff8e1', price: 20 },
  { name: 'Navy Orange', jacket: '#1565c0', pants: '#ff6d00', trim: '#ffffff', price: 30 },
  { name: 'Night Neon', jacket: '#18181b', pants: '#00e676', trim: '#ff2e93', price: 40 },
];

// Skis (BOARDS identifier kept internally). Each pair of skis gives a multiplier bonus.
const BOARDS = [
  { name: 'Classic', base: '#e51c23', stripe: '#ffffff', desc: 'balanced', mod: { speed: 1, turn: 1, trick: 1, boost: 1 } },
  { name: 'Blue Wave', base: '#1565c0', stripe: '#00e5ff', desc: '+speed, +turn', mod: { speed: 1.02, turn: 1.04, trick: 1, boost: 1 } },
  { name: 'Forest', base: '#00a859', stripe: '#ffe600', desc: '+turn, +boost', mod: { speed: 1.02, turn: 1.06, trick: 1, boost: 1.04 } },
  { name: 'Sunset', base: '#ff6d00', stripe: '#6200ea', desc: '+tricks', mod: { speed: 1.03, turn: 1.06, trick: 1.05, boost: 1.04 } },
  { name: 'Ghost', base: '#f5f7fa', stripe: '#ff2e93', desc: '+all, slight', mod: { speed: 1.05, turn: 1.08, trick: 1.07, boost: 1.06 } },
];

function effMult(cfg) {
  const a = AVATARS[cfg.avatar].mult, s = BOARDS[cfg.board].mod;
  return { speed: a.speed * s.speed, turn: a.turn * s.turn, trick: a.trick * s.trick, boost: a.boost * s.boost };
}

const KEYMAP = {
  solo: {
    left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'],
    grab: ['KeyF', 'KeyB'], boost: ['KeyE', 'ShiftLeft', 'ShiftRight', 'Space'], push: ['KeyQ', 'AltRight'],
  },
  p1: {
    left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'],
    grab: ['KeyF'], boost: ['KeyE', 'ShiftLeft', 'ShiftRight'], push: ['KeyQ'],
  },
  p2: {
    left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'],
    grab: ['KeyB'], boost: ['Space'], push: ['AltRight'],
  },
};

const NAV = {
  up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'], ok: ['Enter', 'Space', 'NumpadEnter'], back: ['Escape', 'Backspace'],
};

// ===== 2. UTILS =====
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function hexToRgb(h) {
  if (!h || h[0] !== '#') return [128, 128, 128];
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixColor(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
}

function shade(hex, amt) {
  return mixColor(hex, amt < 0 ? '#000000' : '#ffffff', Math.abs(amt));
}

// Tracks progressive turn hold & smooth pose transitions per rider object
const _rigMem = new WeakMap();
function getRigState(r) {
  let st = _rigMem.get(r);
  if (!st) {
    st = { turnHold: 0, brakeSmooth: 0, tuckSmooth: 0, lastT: 0 };
    _rigMem.set(r, st);
  }
  return st;
}

// ===== 3D RIDER RIG =====
// Coordinate space: X = across (+right), Y = up (+head), Z = forward (+ski tips / face).
// Pivot is centered around the core [0, 52, 0] so 360 spins, flips, and leans rotate cleanly in 3D.
function rigRotate(p, lean, flip, spin) {
  let x = p[0], y = p[1] - 52, z = p[2];

  // 1. Roll / carving lean (around Z)
  let c = Math.cos(lean), s = Math.sin(lean);
  const x1 = x * c - y * s, y1 = x * s + y * c;
  x = x1; y = y1;

  // 2. Pitch / flip (around X)
  c = Math.cos(flip); s = Math.sin(flip);
  const y2 = y * c - z * s, z2 = y * s + z * c;
  y = y2; z = z2;

  // 3. Yaw / 360 spin + turn direction (around Y)
  c = Math.cos(spin); s = Math.sin(spin);
  const x3 = x * c + z * s, z3 = -x * s + z * c;
  return [x3, y + 52, z3];
}

function rotYLocal(p, yaw, ox = 0, oz = 0) {
  const dx = p[0] - ox, dz = p[2] - oz;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [ox + dx * c + dz * s, p[1], oz - dx * s + dz * c];
}

function drawRig(c, x, y, u, r) {
  const avIdx = clamp(r.avatar || 0, 0, AVATARS.length - 1);
  const ofIdx = clamp(r.outfit || 0, 0, OUTFITS.length - 1);
  const bdIdx = clamp(r.board || 0, 0, BOARDS.length - 1);
  const av = AVATARS[avIdx], of = OUTFITS[ofIdx], bd = BOARDS[bdIdx];
  const isFemale = av.gender === 'female';

  const now = typeof r.time === 'number' ? r.time : (typeof performance !== 'undefined' ? performance.now() * 0.001 : 0);
  const st = getRigState(r);
  const dt = st.lastT ? clamp(now - st.lastT, 0.001, 0.08) : 0.016;
  st.lastT = now;

  const isPreview = Boolean(r.face || r.pose === 'shoulder');
  const crouch = clamp(r.crouch || 0, 0, 1);
  const grab = clamp(r.grab || 0, 0, 1);
  const rawTurn = clamp(typeof r.turn === 'number' ? r.turn : (r.lean || 0), -1.4, 1.4);

  // Accumulate turn hold the longer Left/Right is pressed so body + skis carve progressively
  if (!isPreview && Math.abs(rawTurn) > 0.08) {
    const dir = Math.sign(rawTurn);
    if (Math.sign(st.turnHold) !== 0 && Math.sign(st.turnHold) !== dir) {
      st.turnHold = lerp(st.turnHold, 0, clamp(dt * 10, 0, 1));
    }
    st.turnHold = clamp(st.turnHold + dir * dt * 2.2, -1, 1);
  } else {
    st.turnHold = lerp(st.turnHold, 0, clamp(dt * 7, 0, 1));
  }

  const targetBrake = !isPreview ? clamp(typeof r.brake === 'number' ? r.brake : (r.brake || r.braking ? 1 : 0), 0, 1) : 0;
  st.brakeSmooth = lerp(st.brakeSmooth, targetBrake, clamp(dt * 12, 0, 1));
  const brakeAmt = st.brakeSmooth;

  // Forward aerodynamic tuck (when ArrowUp/tuck is active, or crouching while skiing fast without braking)
  const rawTuck = !isPreview
    ? clamp(typeof r.tuck === 'number' ? r.tuck : (r.tuck || r.forward ? 1 : (brakeAmt < 0.15 ? crouch : 0)), 0, 1)
    : 0;
  st.tuckSmooth = lerp(st.tuckSmooth, rawTuck, clamp(dt * 10, 0, 1));
  const tuckSpeed = st.tuckSmooth;

  const airTuck = r.air ? 0.5 + 0.45 * Math.abs(Math.sin((r.flip || 0) * DEG)) : 0;
  const bend = clamp(crouch * 0.45 + tuckSpeed * 0.55 + brakeAmt * 0.45 + airTuck * 0.65 + (isPreview ? 0.12 : 0), 0, 1);

  // Idle breathing & personality animation for preview / main menu
  const phase = avIdx * 1.35;
  const breath = isPreview ? Math.sin(now * 2.4 + phase) : Math.sin(now * 5.5 + phase) * 0.35;
  const sway = isPreview ? Math.sin(now * 1.45 + phase) : 0;
  const hairWave = Math.sin(now * (isPreview ? 2.6 : 9.5) + phase);
  const hairWave2 = Math.cos(now * (isPreview ? 2.1 : 8.2) + phase * 0.7);

  // Turning yaw: whole body + skis turn further into the carve the longer turn is held
  const turnSign = Math.abs(st.turnHold) > 0.04 ? Math.sign(st.turnHold) : (Math.abs(rawTurn) > 0.04 ? Math.sign(rawTurn) : 1);
  const carveYaw = isPreview ? 0 : (st.turnHold * 0.62 + rawTurn * 0.25);
  // Braking yaw: skis and lower body turn sideways (hockey-stop) in the held turn direction
  const brakeYaw = brakeAmt * turnSign * 1.18;

  const lean = isPreview
    ? sway * 0.045
    : (r.lean || 0) * 0.36 - brakeAmt * turnSign * 0.24 + (r.fall ? r.fall * 1.3 : 0);

  const flip = isPreview ? 0 : (r.flip || 0) * DEG;
  const baseSpin = (r.spin || 0) * DEG + ((r.facing || 1) < 0 ? Math.PI : 0);
  // In preview (face: true), turn ~28 deg off straight-on so 3/4 face, flowing hair & shoulder skis look heroic
  const previewAngle = typeof r.menuAngle === 'number' ? r.menuAngle : 0.48;
  const spin = isPreview ? (Math.PI + previewAngle + sway * 0.05) : (baseSpin + carveYaw + brakeYaw * 0.45);

  // Gendered anatomical proportions
  const hipHalf = isFemale ? 7.3 : 6.5;
  const waistHalf = isFemale ? 5.3 : 7.0;
  const shHalf = isFemale ? 8.3 : 10.3;
  const torsoFwdLean = isPreview ? 0.04 : (0.12 + tuckSpeed * 0.56 + crouch * 0.16 - brakeAmt * 0.15);

  // Core joint positions
  const hipY = 50 - bend * 9.5 + (isPreview ? breath * 0.45 : 0);
  const hipZ = -bend * 3.5;
  const torsoLen = isFemale ? 29.5 : 31.0;
  const shY = hipY + Math.cos(torsoFwdLean) * torsoLen + (isPreview ? breath * 0.65 : 0);
  const shZ = hipZ + Math.sin(torsoFwdLean) * torsoLen;

  const neckY = shY + 4.5 * Math.cos(torsoFwdLean * 0.7);
  const neckZ = shZ + 4.5 * Math.sin(torsoFwdLean * 0.7);
  const headY = neckY + 10.5;
  const headZ = neckZ + 1.5 + tuckSpeed * 2.5;

  // Stance & legs (ankles always anchor the ski boots & skis)
  const stanceShiftL = isPreview ? 2.2 : 0;
  const stanceShiftR = isPreview ? -2.2 : 0;
  const ankL = [-hipHalf, 4.2, stanceShiftL];
  const ankR = [hipHalf, 4.2, stanceShiftR];

  const kneeForward = isPreview ? 3.2 : (3.5 + bend * 12.5 + airTuck * 5.0);
  const kneeY = lerp(ankL[1], hipY, 0.52) - airTuck * 5.5;
  const kneeL = [-hipHalf - (brakeAmt * 0.8), kneeY, kneeForward + stanceShiftL * 0.5];
  const kneeR = [hipHalf + (brakeAmt * 0.8), kneeY, kneeForward + stanceShiftR * 0.5];

  const hipL = [-hipHalf + (isPreview ? sway * 0.7 : 0), hipY, hipZ];
  const hipR = [hipHalf + (isPreview ? sway * 0.7 : 0), hipY, hipZ];
  const shL = [-shHalf + (isPreview ? sway * 0.9 : 0), shY, shZ];
  const shR = [shHalf + (isPreview ? sway * 0.9 : 0), shY, shZ];

  // Arms & hands
  let elbL, handL, elbR, handR;
  if (isPreview) {
    // Preview / Main Menu pose: right hand holds skis resting on right shoulder; left hand rests near hip / poles
    // Right hand grips the skis on the shoulder; left hand reaches across to hold them too
    elbR = [shHalf + 5.0, shY - 6.0, shZ + 4.0];
    handR = [shHalf + 2.2, shY + 1.5, shZ + 9.0];
    elbL = [-shHalf - 3.0, shY - 7.0, shZ + 3.5];
    handL = [shHalf - 2.5, shY + 2.5, shZ + 10.5];
  } else if (tuckSpeed > 0.35 && grab < 0.2 && brakeAmt < 0.2) {
    // Aerodynamic forward speed tuck: elbows tucked into ribs, hands near chest
    const t = clamp((tuckSpeed - 0.35) / 0.65, 0, 1);
    elbL = [lerp(-shHalf - 4.5, -shHalf + 1.2, t), lerp(shY - 11, hipY + 7, t), lerp(shZ + 3, shZ - 2, t)];
    elbR = [lerp(shHalf + 4.5, shHalf - 1.2, t), lerp(shY - 11, hipY + 7, t), lerp(shZ + 3, shZ - 2, t)];
    handL = [lerp(-shHalf - 1.5, -4.5, t), lerp(shY - 18, shY - 6, t), lerp(shZ + 12, shZ + 14, t)];
    handR = [lerp(shHalf + 1.5, 4.5, t), lerp(shY - 18, shY - 6, t), lerp(shZ + 12, shZ + 14, t)];
  } else {
    // Active carving / braking / air / grab arms
    const armOut = 4.8 + brakeAmt * 4.5 + (r.air ? 3.5 : 0);
    elbL = [-shHalf - armOut, shY - 10.5 + brakeAmt * 2.5, shZ + 3.0 - brakeAmt * 2.0];
    elbR = [shHalf + armOut, shY - 10.5 + brakeAmt * 2.5, shZ + 3.0 - brakeAmt * 2.0];
    handL = [-shHalf - armOut * 0.55, shY - 18.5 + brakeAmt * 4.0, shZ + 11.5];
    const baseHandR = [shHalf + armOut * 0.55, shY - 18.5 + brakeAmt * 4.0, shZ + 11.5];
    // Grab reaches right gloved hand down to the right ski edge
    handR = [
      lerp(baseHandR[0], ankR[0] + 2.5, grab),
      lerp(baseHandR[1], ankR[1] + 2.5, grab),
      lerp(baseHandR[2], ankR[2] + 6.0, grab),
    ];
  }

  // Push animation: the rider swings both arms out sideways and forward to knock the opponent over
  if (r.push) {
    const side = clamp(r.pushTime ?? 1, 0, 1);
    elbL = [-shHalf - 9, shY - 4, shZ + 6];
    elbR = [shHalf + 9, shY - 4, shZ + 6];
    handL = [-shHalf - 16 * side, shY - 4 + 2 * side, shZ + 14];
    handR = [shHalf + 16 * side, shY - 4 + 2 * side, shZ + 14];
  }

  // Transform & projection helpers (preserve exact ground contact & scale)
  const T = p => rigRotate(p, lean, flip, spin);
  const P = p => {
    const q = T(p);
    return [x + q[0] * u, y - q[1] * u - q[2] * u * 0.5];
  };
  const zOf = p => T(p)[2];
  const shadeZ = (col, z) => shade(col, clamp(-z / 44, -0.26, 0.26));

  const parts = [];

  const seg = (a, b, w, col, cap = 'round') => {
    const pa = P(a), pb = P(b), z = (zOf(a) + zOf(b)) * 0.5;
    parts.push({
      z,
      draw() {
        c.save();
        c.strokeStyle = shadeZ(col, z);
        c.lineWidth = Math.max(1, w * u);
        c.lineCap = cap;
        c.beginPath();
        c.moveTo(pa[0], pa[1]);
        c.lineTo(pb[0], pb[1]);
        c.stroke();
        c.restore();
      },
    });
  };

  // 3D tapered limb capsule (looks like real anatomical limbs instead of flat sticks)
  const limb = (a, b, rA, rB, col) => {
    const pa = P(a), pb = P(b), za = zOf(a), zb = zOf(b), z = (za + zb) * 0.5;
    const dx = pb[0] - pa[0], dy = pb[1] - pa[1];
    const len = Math.hypot(dx, dy);
    parts.push({
      z,
      draw() {
        c.save();
        c.fillStyle = shadeZ(col, z);
        if (len < 0.5) {
          c.beginPath();
          c.arc(pa[0], pa[1], rA * u, 0, TAU);
          c.fill();
        } else {
          const nx = -dy / len, ny = dx / len;
          const ang = Math.atan2(dy, dx);
          c.beginPath();
          c.moveTo(pa[0] + nx * rA * u, pa[1] + ny * rA * u);
          c.lineTo(pb[0] + nx * rB * u, pb[1] + ny * rB * u);
          c.arc(pb[0], pb[1], rB * u, ang + Math.PI * 0.5, ang - Math.PI * 0.5, true);
          c.lineTo(pa[0] - nx * rA * u, pa[1] - ny * rA * u);
          c.arc(pa[0], pa[1], rA * u, ang - Math.PI * 0.5, ang + Math.PI * 0.5, true);
          c.closePath();
          c.fill();
        }
        c.restore();
      },
    });
  };

  const dot = (a, rad, col) => {
    const pa = P(a), z = zOf(a);
    parts.push({
      z,
      draw() {
        c.fillStyle = shadeZ(col, z);
        c.beginPath();
        c.arc(pa[0], pa[1], rad * u, 0, TAU);
        c.fill();
      },
    });
  };

  const poly = (pts, col, strokeCol = null, strokeW = 0.6) => {
    const q = pts.map(P);
    const z = pts.reduce((s, p) => s + zOf(p), 0) / pts.length;
    parts.push({
      z,
      draw() {
        c.fillStyle = shadeZ(col, z);
        c.beginPath();
        q.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])));
        c.closePath();
        c.fill();
        if (strokeCol) {
          c.strokeStyle = shadeZ(strokeCol, z);
          c.lineWidth = strokeW * u;
          c.stroke();
        }
      },
    });
  };

  // ===== 1. SKIS & BINDINGS (always locked to boots, or resting on shoulder in preview) =====
  const drawSkiAssembly = (origin, yawAngle, pitchAngle, rollAngle, sideSign) => {
    const localPt = (lx, ly, lz) => {
      // Roll -> Pitch -> Yaw around local origin
      let x0 = lx, y0 = ly, z0 = lz;
      let cr = Math.cos(rollAngle), sr = Math.sin(rollAngle);
      const xr = x0 * cr - y0 * sr, yr = x0 * sr + y0 * cr;
      x0 = xr; y0 = yr;

      let cp = Math.cos(pitchAngle), sp = Math.sin(pitchAngle);
      const yp = y0 * cp - z0 * sp, zp = y0 * sp + z0 * cp;
      y0 = yp; z0 = zp;

      let cy = Math.cos(yawAngle), sy = Math.sin(yawAngle);
      const xy = x0 * cy + z0 * sy, zy = -x0 * sy + z0 * cy;
      return [origin[0] + xy, origin[1] + y0, origin[2] + zy];
    };

    // Main ski deck (heel to shovel) + upturned curved tip
    const tailL = localPt(-2.4, 0.8, -19);
    const tailR = localPt(2.4, 0.8, -19);
    const midL = localPt(-2.2, 1.3, 18);
    const midR = localPt(2.2, 1.3, 18);
    const tipBendL = localPt(-1.9, 2.6, 29);
    const tipBendR = localPt(1.9, 2.6, 29);
    const tipTop = localPt(0, 5.8, 36.5);

    poly([tailL, tailR, midR, midL], bd.base, shade(bd.base, -0.35), 0.5);
    poly([midL, midR, tipBendR, tipBendL], bd.base, shade(bd.base, -0.35), 0.5);
    poly([tipBendL, tipBendR, tipTop], bd.stripe, shade(bd.base, -0.35), 0.5);

    // Center racing stripe & edge highlight
    seg(localPt(0, 1.0, -17.5), localPt(0, 1.5, 25), 1.1, bd.stripe);
    seg(localPt(sideSign * 2.1, 1.1, -18), localPt(sideSign * 2.0, 2.4, 28), 0.55, '#cfd8dc');

    // Ski binding clamping boot directly to the ski
    const bindBackL = localPt(-2.1, 1.5, -6.5);
    const bindBackR = localPt(2.1, 1.5, -6.5);
    const bindFrontL = localPt(-2.1, 1.5, 8.5);
    const bindFrontR = localPt(2.1, 1.5, 8.5);
    const bindTopB = localPt(0, 3.3, -6.5);
    const bindTopF = localPt(0, 3.3, 8.5);
    poly([bindBackL, bindBackR, bindFrontR, bindFrontL], '#18181b');
    seg(bindTopB, bindTopF, 2.4, '#374151');
    dot(localPt(0, 3.4, 8.2), 1.5, of.trim);
  };

  if (isPreview) {
    // Skis held together resting diagonally across the right shoulder
    const shoulderAnchor = [shR[0] + 1.4, shR[1] + 2.2, shR[2] + 3.0];
    drawSkiAssembly([shoulderAnchor[0] - 1.3, shoulderAnchor[1], shoulderAnchor[2]], -0.14, -0.58, 0.22, -1);
    drawSkiAssembly([shoulderAnchor[0] + 1.5, shoulderAnchor[1] - 0.4, shoulderAnchor[2] + 0.5], -0.14, -0.58, 0.22, 1);
  } else {
    // Skis locked directly beneath left and right ski boots, turning further into carve/brake
    const extraSkiYaw = brakeAmt * turnSign * 0.62;
    drawSkiAssembly([ankL[0], 0.4, ankL[2]], extraSkiYaw, 0, -lean * 0.2, -1);
    drawSkiAssembly([ankR[0], 0.4, ankR[2]], extraSkiYaw, 0, -lean * 0.2, 1);
  }

  // ===== 2. SKI BOOTS (connected directly to ankles & bindings) =====
  const drawBoot = (ank, yawAngle, sideSign) => {
    const bp = (lx, ly, lz) => {
      const cy = Math.cos(yawAngle), sy = Math.sin(yawAngle);
      return [ank[0] + lx * cy + lz * sy, ank[1] + ly, ank[2] - lx * sy + lz * cy];
    };
    const heelB = bp(0, -2.5, -5.2);
    const toeB = bp(0, -2.4, 7.6);
    const cuffTop = bp(0, 4.8, 0.4);
    const instep = bp(0, 0.6, 5.4);
    // Rigid boot shell
    limb(heelB, toeB, 2.3, 2.0, '#1e293b');
    limb(cuffTop, bp(0, -1.8, -1.2), 3.1, 2.8, '#0f172a');
    limb(cuffTop, instep, 2.7, 2.1, '#1e293b');
    // Boot cuff collar & 2 ski-boot buckles in outfit trim color
    seg(bp(-2.4, 4.4, -1.8), bp(2.4, 4.4, -1.8), 1.5, of.trim);
    seg(bp(-2.1, 1.3, 3.2), bp(2.1, 1.3, 3.2), 1.0, of.trim);
    seg(bp(-2.2, 2.9, 1.5), bp(2.2, 2.9, 1.5), 1.0, of.trim);
    dot(bp(sideSign * 2.2, 1.8, 2.2), 0.9, '#e2e8f0');
  };

  const bootYaw = isPreview ? 0 : brakeAmt * turnSign * 0.62;
  drawBoot(ankL, bootYaw, -1);
  drawBoot(ankR, bootYaw, 1);

  // ===== 3. LEGS (volumetric thighs, knees, and ski pants) =====
  const thighRad = isFemale ? 4.3 : 4.6;
  const kneeRad = isFemale ? 3.5 : 3.8;
  const calfRad = isFemale ? 3.3 : 3.6;

  limb(hipL, kneeL, thighRad, kneeRad, of.pants);
  limb(kneeL, [ankL[0], ankL[1] + 3.5, ankL[2]], kneeRad, calfRad, of.pants);
  limb(hipR, kneeR, thighRad, kneeRad, of.pants);
  limb(kneeR, [ankR[0], ankR[1] + 3.5, ankR[2]], kneeRad, calfRad, of.pants);

  // Side stripe accent on ski pants
  seg([hipL[0] - thighRad * 0.75, hipL[1], hipL[2]], [kneeL[0] - kneeRad * 0.75, kneeL[1], kneeL[2]], 1.1, of.trim);
  seg([hipR[0] + thighRad * 0.75, hipR[1], hipR[2]], [kneeR[0] + kneeRad * 0.75, kneeR[1], kneeR[2]], 1.1, of.trim);

  // ===== 4. 3D VOLUMETRIC SKI JACKET TORSO (never flattens during 360 spins!) =====
  const hipDepthF = isFemale ? 5.2 : 5.5;
  const hipDepthB = isFemale ? -5.6 : -5.4;
  const waistDepthF = isFemale ? 4.2 : 5.0;
  const waistDepthB = isFemale ? -4.3 : -4.8;
  const chestDepthF = isFemale ? 5.6 : 6.2;
  const chestDepthB = isFemale ? -5.4 : -5.8;

  const waistY = lerp(hipY, shY, 0.44);
  const waistZ = lerp(hipZ, shZ, 0.44);
  const chestY = lerp(hipY, shY, 0.78);
  const chestZ = lerp(hipZ, shZ, 0.78);

  const wFL = [-waistHalf, waistY, waistZ + waistDepthF];
  const wFR = [waistHalf, waistY, waistZ + waistDepthF];
  const wBL = [-waistHalf, waistY, waistZ + waistDepthB];
  const wBR = [waistHalf, waistY, waistZ + waistDepthB];

  const hFL = [-hipHalf - 0.8, hipY - 1.5, hipZ + hipDepthF];
  const hFR = [hipHalf + 0.8, hipY - 1.5, hipZ + hipDepthF];
  const hBL = [-hipHalf - 0.8, hipY - 1.5, hipZ + hipDepthB];
  const hBR = [hipHalf + 0.8, hipY - 1.5, hipZ + hipDepthB];

  const cFL = [-shHalf * 0.88, chestY, chestZ + chestDepthF];
  const cFR = [shHalf * 0.88, chestY, chestZ + chestDepthF];
  const cBL = [-shHalf * 0.88, chestY, chestZ + chestDepthB];
  const cBR = [shHalf * 0.88, chestY, chestZ + chestDepthB];

  const sTopL = [-shHalf * 0.75, shY + 2.2, shZ + 1.5];
  const sTopR = [shHalf * 0.75, shY + 2.2, shZ + 1.5];
  const sTopBL = [-shHalf * 0.75, shY + 2.2, shZ - 2.8];
  const sTopBR = [shHalf * 0.75, shY + 2.2, shZ - 2.8];

  const jacketDark = shade(of.jacket, -0.14);
  const jacketLight = shade(of.jacket, 0.1);

  // Lower torso (hips -> waist)
  poly([hFL, hFR, wFR, wFL], of.jacket);
  poly([hBR, hBL, wBL, wBR], jacketDark);
  poly([hBL, hFL, wFL, wBL], jacketDark);
  poly([hFR, hBR, wBR, wFR], jacketDark);

  // Upper torso (waist -> chest -> shoulders)
  poly([wFL, wFR, cFR, cFL], jacketLight);
  poly([wBR, wBL, cBL, cBR], jacketDark);
  poly([wBL, wFL, cFL, cBL], of.jacket);
  poly([wFR, wBR, cBR, cFR], of.jacket);

  // Shoulder yoke & cap
  poly([cFL, cFR, sTopR, sTopL], of.trim);
  poly([cBR, cBL, sTopBL, sTopBR], of.trim);
  poly([sTopL, sTopR, sTopBR, sTopBL], of.trim);

  // Feminine chest / bust 3D contouring for female avatars
  if (isFemale) {
    const bustY = lerp(waistY, chestY, 0.62);
    const bustZ = lerp(waistZ, chestZ, 0.62) + chestDepthF + 1.45;
    dot([-3.3, bustY, bustZ], 3.35, jacketLight);
    dot([3.3, bustY, bustZ], 3.35, jacketLight);
    // Subtle center crease shadow
    seg([0, bustY - 2.4, bustZ - 0.6], [0, bustY + 2.4, bustZ - 0.6], 0.7, jacketDark);
  }

  // Front jacket zipper & zipper pull + powder skirt hem
  const zipZ = (isFemale ? chestDepthF + 0.9 : chestDepthF + 0.3);
  seg([0, hipY - 1.2, hipZ + hipDepthF + 0.2], [0, waistY, waistZ + waistDepthF + 0.2], 0.95, '#1e293b');
  seg([0, waistY, waistZ + waistDepthF + 0.2], [0, shY + 2.5, shZ + zipZ * 0.55], 0.95, '#1e293b');
  dot([0, shY - 1.0, shZ + zipZ * 0.65], 1.1, '#f8fafc');
  seg([hFL[0], hFL[1] + 0.6, hFL[2] + 0.2], [hFR[0], hFR[1] + 0.6, hFR[2] + 0.2], 1.4, of.trim);

  // High ski jacket collar + neck
  limb([0, shY + 0.5, shZ], [0, neckY + 1.5, neckZ], 4.4, 4.1, of.trim);
  limb([0, neckY, neckZ], [0, headY - 3.5, headZ], isFemale ? 2.6 : 3.2, isFemale ? 2.5 : 3.1, av.skin);

  // ===== 5. ROUNDED SHOULDERS, ARMS, SHAPED GLOVES & SKI POLES =====
  const armR = isFemale ? 2.8 : 3.4;
  const foreArmR = isFemale ? 2.4 : 2.9;

  // Rounded shoulder caps
  dot(shL, armR + 0.8, of.jacket);
  dot(shR, armR + 0.8, of.jacket);

  // Left & right arms
  limb(shL, elbL, armR, foreArmR, of.jacket);
  limb(elbL, handL, foreArmR, foreArmR * 0.88, of.jacket);
  limb(shR, elbR, armR, foreArmR, of.jacket);
  limb(elbR, handR, foreArmR, foreArmR * 0.88, of.jacket);

  // Shaped ski gloves (wrist cuff + palm + thumb)
  const drawGlove = (hand, elb, sideSign) => {
    const dx = hand[0] - elb[0], dy = hand[1] - elb[1], dz = hand[2] - elb[2];
    const d = Math.hypot(dx, dy, dz) || 1;
    const ux = dx / d, uy = dy / d, uz = dz / d;
    const cuff = [hand[0] - ux * 2.2, hand[1] - uy * 2.2, hand[2] - uz * 2.2];
    const tip = [hand[0] + ux * 2.3, hand[1] + uy * 2.3, hand[2] + uz * 2.3];
    const thumb = [hand[0] - sideSign * 1.6 + ux * 0.8, hand[1] + 1.0, hand[2] + uz * 0.8 + 1.0];
    limb(cuff, hand, 2.7, 2.4, of.trim);
    limb(hand, tip, 2.5, 2.0, '#1e293b');
    dot(thumb, 1.45, '#1e293b');
  };
  drawGlove(handL, elbL, -1);
  drawGlove(handR, elbR, 1);

  // Ski poles
  if (isPreview) {
    // Poles planted neatly beside left boot while right hand holds skis on shoulder
    const poleTop = [handL[0] - 1.5, handL[1] + 5.5, handL[2] + 1.0];
    const poleBot = [ankL[0] - 6.5, 0.5, ankL[2] + 2.5];
    seg(poleTop, poleBot, 1.3, '#cbd5e1');
    seg([poleTop[0] + 0.7, poleTop[1] - 0.5, poleTop[2] - 0.6], [poleBot[0] + 0.9, 0.5, poleBot[2] - 0.8], 1.3, '#94a3b8');
    dot([poleBot[0], 1.8, poleBot[2]], 2.2, of.trim);
  } else {
    let tipL, tipR;
    if (tuckSpeed > 0.35 && grab < 0.2 && brakeAmt < 0.2) {
      // Aerodynamic speed tuck: poles swept straight back parallel to snow
      tipL = [handL[0] - 2.0, handL[1] + 1.5, handL[2] - 34];
      tipR = [handR[0] + 2.0, handR[1] + 1.5, handR[2] - 34];
    } else {
      // Natural skiing poles angled back & outward from gloved hands
      tipL = [handL[0] - 8.5, Math.max(1.0, handL[1] - 34), handL[2] - 18];
      tipR = [handR[0] + 8.5, Math.max(1.0, handR[1] - 34), handR[2] - 18];
    }
    seg(handL, tipL, 1.35, '#e2e8f0');
    seg(handR, tipR, 1.35, '#e2e8f0');
    dot([lerp(handL[0], tipL[0], 0.92), lerp(handL[1], tipL[1], 0.92), lerp(handL[2], tipL[2], 0.92)], 2.1, of.trim);
    dot([lerp(handR[0], tipR[0], 0.92), lerp(handR[1], tipR[1], 0.92), lerp(handR[2], tipR[2], 0.92)], 2.1, of.trim);
  }

  // ===== 6. 3D HUMAN HEAD, FACE, FLOWING HAIR & OAKLEY GOGGLES =====
  const headCenter = [0, headY, headZ];
  const hcProj = P(headCenter);
  const hz = zOf(headCenter);

  // Helper to get camera-facing visibility of any point on the head
  const headRelZ = localOffset => zOf([headCenter[0] + localOffset[0], headCenter[1] + localOffset[1], headCenter[2] + localOffset[2]]) - hz;
  const headPt = localOffset => P([headCenter[0] + localOffset[0], headCenter[1] + localOffset[1], headCenter[2] + localOffset[2]]);

  // A. Long flowing hair strands for female avatars (drawn in 3D space so they trail & sway naturally)
  if (isFemale) {
    const flowBack = isPreview ? -3.2 : (-5.5 - tuckSpeed * 5.0 - (r.air ? 3.5 : 0));
    const flowSide = isPreview ? sway * 1.8 : (-rawTurn * 4.5 + hairWave * 1.4);
    const hairDark = shade(av.hair, -0.18);
    const hairLight = shade(av.hair, 0.12);

    // Back hair curtain (3 vertical strands flowing down over the back of the jacket)
    [-4.2, 0, 4.2].forEach((hx, idx) => {
      const wave = idx === 1 ? hairWave2 : hairWave;
      const root = [hx, headY + 1.0, headZ - 6.8];
      const mid = [hx * 1.2 + flowSide * 0.45 + wave * 0.9, shY - 1.5, shZ - 6.8 + flowBack * 0.5];
      const tip = [hx * 1.35 + flowSide + wave * 1.7, shY - 13.5, shZ - 7.5 + flowBack];
      limb(root, mid, 3.6, 3.2, idx === 1 ? av.hair : hairDark);
      limb(mid, tip, 3.2, 1.8, idx === 1 ? hairLight : av.hair);
    });

    // Front-side long locks framing the face and draping over the chest/shoulders
    [-1, 1].forEach(side => {
      const sRoot = [side * 6.8, headY + 1.5, headZ + 1.2];
      const sMid = [side * 7.6 + flowSide * 0.35, shY + 1.0, shZ + 3.2 + flowBack * 0.25];
      const sTip = [side * 6.5 + flowSide * 0.7 + hairWave * 1.1, shY - 9.5, shZ + 4.5 + flowBack * 0.4];
      limb(sRoot, sMid, 2.3, 2.0, av.hair);
      limb(sMid, sTip, 2.0, 1.1, hairLight);
    });
  }

  // B. 3D Head, facial features, hair crown, headgear & wrap-around Oakley goggles
  parts.push({
    z: hz,
    draw() {
      const rHead = (isFemale ? 7.6 : 8.1) * u;
      c.save();

      // 1. Base head & slightly tapered human jaw
      c.fillStyle = shadeZ(av.skin, hz);
      c.beginPath();
      c.arc(hcProj[0], hcProj[1] - 0.6 * u, rHead, 0, TAU);
      c.fill();

      const chinP = headPt([0, -6.6, 3.2]);
      c.beginPath();
      c.arc(chinP[0], chinP[1], (isFemale ? 4.4 : 5.0) * u, 0, TAU);
      c.fill();

      // 2. Back & side hair cap
      const backHairRel = headRelZ([0, 1.5, -5.0]);
      if (backHairRel < 4.5) {
        const bh = headPt([0, 1.8, -2.2]);
        c.fillStyle = shadeZ(av.hair, hz);
        c.beginPath();
        c.arc(bh[0], bh[1], rHead * 1.05, 0, TAU);
        c.fill();
      }

      // 3. Facial features (only rendered smoothly when on camera-facing side of head)
      const faceForwardRel = headRelZ([0, 0, 7.6]);
      if (faceForwardRel < 1.2) {
        const faceVis = clamp(-faceForwardRel / 7.6, 0.15, 1);

        // Subtle rosy cheeks
        [-3.4, 3.4].forEach(cx => {
          if (headRelZ([cx, -2.0, 6.6]) < 0.5) {
            const cp = headPt([cx, -2.0, 6.6]);
            c.fillStyle = isFemale ? 'rgba(244, 114, 182, 0.28)' : 'rgba(239, 68, 68, 0.16)';
            c.beginPath();
            c.arc(cp[0], cp[1], 1.7 * u, 0, TAU);
            c.fill();
          }
        });

        // Nose (gives clear human profile when spinning 90° / 270°!)
        if (headRelZ([0, -1.2, 8.6]) < 1.5) {
          const np = headPt([0, -1.2, 8.5]);
          c.fillStyle = shade(av.skin, -0.14);
          c.beginPath();
          c.arc(np[0], np[1], 1.25 * u, 0, TAU);
          c.fill();
        }

        // Mouth / smile
        if (headRelZ([0, -3.7, 7.3]) < 0.2) {
          const mp = headPt([0, -3.7, 7.3]);
          c.strokeStyle = isFemale ? '#be185d' : '#7f1d1d';
          c.lineWidth = (isFemale ? 1.35 : 1.15) * u;
          c.lineCap = 'round';
          c.beginPath();
          c.arc(mp[0], mp[1] - 0.5 * u, 2.1 * u * faceVis, 0.18 * Math.PI, 0.82 * Math.PI);
          c.stroke();
        }

        // Eyes & eyebrows (clearly visible in preview when goggles are on forehead!)
        if (isPreview) {
          [-2.6, 2.6].forEach(ex => {
            if (headRelZ([ex, 0.7, 7.2]) < 0.2) {
              const ep = headPt([ex, 0.7, 7.2]);
              const eW = 1.45 * u * Math.max(0.45, faceVis);
              // Eye white
              c.fillStyle = '#ffffff';
              c.beginPath();
              c.ellipse(ep[0], ep[1], eW, 1.05 * u, 0, 0, TAU);
              c.fill();
              // Iris & pupil
              c.fillStyle = '#1e293b';
              c.beginPath();
              c.arc(ep[0], ep[1], 0.78 * u, 0, TAU);
              c.fill();
              // Catchlight
              c.fillStyle = '#ffffff';
              c.beginPath();
              c.arc(ep[0] - 0.25 * u, ep[1] - 0.25 * u, 0.28 * u, 0, TAU);
              c.fill();
              // Eyebrow
              const bp = headPt([ex, 2.3, 7.1]);
              c.strokeStyle = shade(av.hair, -0.25);
              c.lineWidth = 1.0 * u;
              c.beginPath();
              c.moveTo(bp[0] - eW, bp[1] + 0.2 * u);
              c.lineTo(bp[0] + eW, bp[1] - 0.15 * u);
              c.stroke();
            }
          });
        }
      }

      // 4. Styled top hair / cool male cuts
      const crownP = headPt([0, 5.2, 0.5]);
      c.fillStyle = shadeZ(av.hair, hz);
      if (av.hairStyle === 'windswept') {
        // Cool layered windswept hair
        [-3.5, 0, 3.8].forEach((ox, i) => {
          const tp = headPt([ox + hairWave * 0.4, 6.8 + (i === 1 ? 1.4 : 0.4), 1.5 - i * 0.8]);
          c.beginPath();
          c.ellipse(tp[0], tp[1], 4.2 * u, 2.7 * u, -0.25 + i * 0.2, 0, TAU);
          c.fill();
        });
      } else if (av.hairStyle === 'quiff') {
        const qp = headPt([0, 7.2, 2.8]);
        c.beginPath();
        c.ellipse(qp[0], qp[1], 4.5 * u, 3.2 * u, -0.2, 0, TAU);
        c.fill();
      } else if (av.hairStyle === 'spiky') {
        [-3.2, -1.1, 1.1, 3.2].forEach((sx, i) => {
          const b1 = headPt([sx - 1.4, 5.6, 1.5]);
          const tip = headPt([sx * 1.15, 9.2 + (i % 2) * 1.2, 2.2]);
          const b2 = headPt([sx + 1.4, 5.6, 1.5]);
          c.beginPath();
          c.moveTo(b1[0], b1[1]);
          c.lineTo(tip[0], tip[1]);
          c.lineTo(b2[0], b2[1]);
          c.closePath();
          c.fill();
        });
      } else if (av.hairStyle === 'fade') {
        const fp = headPt([0, 6.2, 0.4]);
        c.beginPath();
        c.ellipse(fp[0], fp[1], 6.4 * u, 2.8 * u, 0, 0, TAU);
        c.fill();
      } else {
        // Female parted hair crown
        c.beginPath();
        c.arc(crownP[0], crownP[1], rHead * 0.96, Math.PI, TAU);
        c.fill();
      }

      // 5. Headgear: Headband or Beanie (no helmets!)
      if (av.headgear === 'headband') {
        const hbL = headPt([-7.4, 3.2, -1.5]);
        const hbF = headPt([0, 3.4, 7.4]);
        const hbR = headPt([7.4, 3.2, -1.5]);
        const hbB = headPt([0, 2.6, -7.5]);
        c.strokeStyle = av.helmet;
        c.lineWidth = 2.8 * u;
        c.lineCap = 'round';
        c.beginPath();
        if (headRelZ([0, 3.4, 7.4]) < 1.5) {
          c.moveTo(hbL[0], hbL[1]);
          c.quadraticCurveTo(hbF[0], hbF[1], hbR[0], hbR[1]);
        } else {
          c.moveTo(hbL[0], hbL[1]);
          c.quadraticCurveTo(hbB[0], hbB[1], hbR[0], hbR[1]);
        }
        c.stroke();
      } else if (av.headgear === 'beanie') {
        const bp = headPt([0, 4.6, -0.6]);
        c.fillStyle = av.helmet;
        c.beginPath();
        c.arc(bp[0], bp[1], rHead * 1.03, Math.PI * 0.92, Math.PI * 2.08);
        c.fill();
        // Folded rib cuff
        c.strokeStyle = av.stripe;
        c.lineWidth = 2.4 * u;
        const cL = headPt([-7.5, 3.8, 0]);
        const cM = headPt([0, 4.0, headRelZ([0, 4, 7]) < 0 ? 7.3 : -7.3]);
        const cR = headPt([7.5, 3.8, 0]);
        c.beginPath();
        c.moveTo(cL[0], cL[1]);
        c.quadraticCurveTo(cM[0], cM[1], cR[0], cR[1]);
        c.stroke();
      }

      // 6. Oakley-style Ski Goggles: on FOREHEAD in preview/menu, over EYES when skiing!
      const gY = isPreview ? 5.2 : 0.9;
      const gZ = isPreview ? 6.6 : 7.6;

      // Goggle elastic strap around the head
      const sL = headPt([-7.6, gY - 0.3, 0]);
      const sR = headPt([7.6, gY - 0.3, 0]);
      const sB = headPt([0, gY - 0.6, -7.8]);
      c.strokeStyle = av.goggleStrap;
      c.lineWidth = 2.6 * u;
      c.beginPath();
      c.moveTo(sL[0], sL[1]);
      c.quadraticCurveTo(sB[0], sB[1], sR[0], sR[1]);
      c.stroke();

      // Wrap-around cylindrical Oakley frame & iridium mirror lens
      const gCenterRel = headRelZ([0, gY, gZ]);
      if (gCenterRel < 3.8) {
        const gL = headPt([-5.6, gY, gZ - 2.4]);
        const gC = headPt([0, gY, gZ + 0.6]);
        const gR = headPt([5.6, gY, gZ - 2.4]);
        const gH = 2.45 * u;

        // Outer frame
        c.beginPath();
        c.moveTo(gL[0], gL[1] - gH);
        c.quadraticCurveTo(gC[0], gC[1] - gH * 1.15, gR[0], gR[1] - gH);
        c.lineTo(gR[0], gR[1] + gH);
        c.quadraticCurveTo(gC[0], gC[1] + gH * 0.95, gL[0], gL[1] + gH);
        c.closePath();
        c.fillStyle = av.goggleFrame;
        c.fill();

        // Inner iridium gradient lens
        const grad = c.createLinearGradient(gL[0], gL[1] - gH, gR[0], gR[1] + gH);
        grad.addColorStop(0, av.goggleLensA);
        grad.addColorStop(0.55, av.goggleLensB);
        grad.addColorStop(1, av.goggleLensA);

        const lH = gH * 0.74;
        c.beginPath();
        c.moveTo(gL[0] + (gC[0] - gL[0]) * 0.1, gL[1] - lH);
        c.quadraticCurveTo(gC[0], gC[1] - lH * 1.1, gR[0] - (gR[0] - gC[0]) * 0.1, gR[1] - lH);
        c.lineTo(gR[0] - (gR[0] - gC[0]) * 0.1, gR[1] + lH);
        c.quadraticCurveTo(gC[0], gC[1] + lH * 0.9, gL[0] + (gC[0] - gL[0]) * 0.1, gL[1] + lH);
        c.closePath();
        c.fillStyle = grad;
        c.fill();

        // Crisp Oakley diagonal lens shine / reflection
        c.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        c.lineWidth = 1.15 * u;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(lerp(gL[0], gC[0], 0.35), gC[1] - lH * 0.55);
        c.lineTo(lerp(gL[0], gC[0], 0.78), gC[1] + lH * 0.55);
        c.stroke();
      }

      c.restore();
    },
  });

  // Back-to-front 3D painter's sort so limbs, hair, skis, and body never clip incorrectly
  parts.sort((a, b) => b.z - a.z);
  for (const q of parts) q.draw();
}

// Alias matching top-of-file API note
function drawRider(c, x, y, u, r) {
  drawRig(c, x, y, u, r);
}

// Main menu showcase: draws 3 avatars (1 front center, 2 flanking slightly behind) with skis on shoulders
function drawMenuTrio(c, cx, cy, u, avatarIndices = [0, 1, 2]) {
  const [centerIdx, leftIdx, rightIdx] = avatarIndices;
  // Back-left rider
  drawRig(c, cx - 40 * u, cy - 22 * u, u * 0.8, {
    avatar: leftIdx % AVATARS.length,
    outfit: leftIdx % OUTFITS.length,
    board: leftIdx % BOARDS.length,
    face: true,
    menuAngle: 0.58,
  });
  // Back-right rider
  drawRig(c, cx + 40 * u, cy - 22 * u, u * 0.8, {
    avatar: rightIdx % AVATARS.length,
    outfit: rightIdx % OUTFITS.length,
    board: rightIdx % BOARDS.length,
    face: true,
    menuAngle: -0.58,
  });
  // Front-center hero rider
  drawRig(c, cx, cy + 6 * u, u * 1.04, {
    avatar: centerIdx % AVATARS.length,
    outfit: centerIdx % OUTFITS.length,
    board: centerIdx % BOARDS.length,
    face: true,
    menuAngle: 0.35,
  });
}
