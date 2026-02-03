// ─── 3D Body Renderer ───
// Draws a full-body humanoid figure using Canvas 2D with simulated 3D depth:
// gradient-shaded capsule limbs, radial-gradient sphere joints, a filled torso
// polygon, a head with highlight, and optional hands/feet.

import { LANDMARKS } from './exercises';

// ─── LIMB DEFINITIONS ───
// Each limb connects two landmarks and has a thickness class
const LIMB_DEFS = [
  // Torso sides
  { a: LANDMARKS.LEFT_SHOULDER,  b: LANDMARKS.LEFT_HIP,     thickness: 'torso' },
  { a: LANDMARKS.RIGHT_SHOULDER, b: LANDMARKS.RIGHT_HIP,    thickness: 'torso' },
  // Upper arms
  { a: LANDMARKS.LEFT_SHOULDER,  b: LANDMARKS.LEFT_ELBOW,   thickness: 'upperArm' },
  { a: LANDMARKS.RIGHT_SHOULDER, b: LANDMARKS.RIGHT_ELBOW,  thickness: 'upperArm' },
  // Forearms
  { a: LANDMARKS.LEFT_ELBOW,     b: LANDMARKS.LEFT_WRIST,   thickness: 'forearm' },
  { a: LANDMARKS.RIGHT_ELBOW,    b: LANDMARKS.RIGHT_WRIST,  thickness: 'forearm' },
  // Upper legs
  { a: LANDMARKS.LEFT_HIP,       b: LANDMARKS.LEFT_KNEE,    thickness: 'thigh' },
  { a: LANDMARKS.RIGHT_HIP,      b: LANDMARKS.RIGHT_KNEE,   thickness: 'thigh' },
  // Lower legs
  { a: LANDMARKS.LEFT_KNEE,      b: LANDMARKS.LEFT_ANKLE,   thickness: 'shin' },
  { a: LANDMARKS.RIGHT_KNEE,     b: LANDMARKS.RIGHT_ANKLE,  thickness: 'shin' },
];

// Thickness multiplier (fraction of a base unit derived from shoulder width)
const THICKNESS = {
  torso:    0.38,
  thigh:    0.30,
  shin:     0.22,
  upperArm: 0.22,
  forearm:  0.18,
};

// Joint radii multiplier
const JOINT_SIZES = {
  [LANDMARKS.LEFT_SHOULDER]:  0.30,
  [LANDMARKS.RIGHT_SHOULDER]: 0.30,
  [LANDMARKS.LEFT_ELBOW]:     0.22,
  [LANDMARKS.RIGHT_ELBOW]:    0.22,
  [LANDMARKS.LEFT_WRIST]:     0.18,
  [LANDMARKS.RIGHT_WRIST]:    0.18,
  [LANDMARKS.LEFT_HIP]:       0.30,
  [LANDMARKS.RIGHT_HIP]:      0.30,
  [LANDMARKS.LEFT_KNEE]:      0.25,
  [LANDMARKS.RIGHT_KNEE]:     0.25,
  [LANDMARKS.LEFT_ANKLE]:     0.20,
  [LANDMARKS.RIGHT_ANKLE]:    0.20,
};

// ─── Helper: get pixel coords from a landmark (works for both user + ghost) ───
function px(landmark, w, h) {
  if (!landmark) return null;
  return { x: landmark.x * w, y: landmark.y * h };
}

// ─── Helper: check visibility for user landmarks ───
function isVisible(lm) {
  if (!lm) return false;
  // Ghost poses don't have visibility; user landmarks do
  return lm.visibility === undefined || lm.visibility > 0.4;
}

// ─── Compute a base unit for sizing (distance between shoulders) ───
function baseUnit(pose, w, h) {
  const ls = pose[LANDMARKS.LEFT_SHOULDER];
  const rs = pose[LANDMARKS.RIGHT_SHOULDER];
  if (!ls || !rs) return 30; // fallback
  const dx = ls.x * w - rs.x * w;
  const dy = ls.y * h - rs.y * h;
  return Math.max(Math.sqrt(dx * dx + dy * dy), 20);
}

// ─── Draw a 3D capsule limb between two points ───
function drawCapsule(ctx, x1, y1, x2, y2, radius, baseColor, highlightColor) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 1) return;

  // Normal perpendicular to the limb direction
  const nx = -dy / len;
  const ny = dx / len;

  ctx.save();

  // Create gradient perpendicular to the limb axis for 3D effect
  const gx1 = (x1 + x2) / 2 + nx * radius;
  const gy1 = (y1 + y2) / 2 + ny * radius;
  const gx2 = (x1 + x2) / 2 - nx * radius;
  const gy2 = (y1 + y2) / 2 - ny * radius;

  const grad = ctx.createLinearGradient(gx1, gy1, gx2, gy2);
  grad.addColorStop(0, highlightColor);
  grad.addColorStop(0.4, baseColor);
  grad.addColorStop(1, darkenColor(baseColor, 0.4));

  // Draw the capsule shape (rounded rectangle along the limb)
  ctx.beginPath();
  // Start cap
  ctx.arc(x1, y1, radius, Math.atan2(-nx, -ny) + Math.PI, Math.atan2(-nx, -ny), false);
  // End cap
  ctx.arc(x2, y2, radius, Math.atan2(-nx, -ny), Math.atan2(-nx, -ny) + Math.PI, false);
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle edge line for definition
  ctx.strokeStyle = darkenColor(baseColor, 0.25);
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

// ─── Draw a 3D sphere joint ───
function drawSphere(ctx, x, y, radius, baseColor, highlightColor) {
  ctx.save();

  // Radial gradient: bright highlight offset up-left, dark at edges
  const grad = ctx.createRadialGradient(
    x - radius * 0.3, y - radius * 0.3, radius * 0.1,
    x, y, radius
  );
  grad.addColorStop(0, highlightColor);
  grad.addColorStop(0.6, baseColor);
  grad.addColorStop(1, darkenColor(baseColor, 0.35));

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle rim
  ctx.strokeStyle = darkenColor(baseColor, 0.2);
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

// ─── Draw the torso as a filled quad with gradient ───
function drawTorso(ctx, ls, rs, lh, rh, baseColor, highlightColor) {
  if (!ls || !rs || !lh || !rh) return;

  ctx.save();

  const grad = ctx.createLinearGradient(ls.x, ls.y, lh.x, lh.y);
  grad.addColorStop(0, highlightColor);
  grad.addColorStop(0.5, baseColor);
  grad.addColorStop(1, darkenColor(baseColor, 0.3));

  // Draw a slightly curved quad
  ctx.beginPath();
  ctx.moveTo(ls.x, ls.y);

  // Top edge (shoulder to shoulder) — slight outward curve
  const topMidX = (ls.x + rs.x) / 2;
  const topMidY = (ls.y + rs.y) / 2 - Math.abs(rs.x - ls.x) * 0.05;
  ctx.quadraticCurveTo(topMidX, topMidY, rs.x, rs.y);

  // Right side (right shoulder to right hip) — slight outward curve
  const rightMidX = (rs.x + rh.x) / 2 + Math.abs(rs.y - rh.y) * 0.08;
  const rightMidY = (rs.y + rh.y) / 2;
  ctx.quadraticCurveTo(rightMidX, rightMidY, rh.x, rh.y);

  // Bottom edge (right hip to left hip)
  const botMidX = (rh.x + lh.x) / 2;
  const botMidY = (rh.y + lh.y) / 2 + Math.abs(rh.x - lh.x) * 0.05;
  ctx.quadraticCurveTo(botMidX, botMidY, lh.x, lh.y);

  // Left side (left hip to left shoulder)
  const leftMidX = (lh.x + ls.x) / 2 - Math.abs(ls.y - lh.y) * 0.08;
  const leftMidY = (lh.y + ls.y) / 2;
  ctx.quadraticCurveTo(leftMidX, leftMidY, ls.x, ls.y);

  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = darkenColor(baseColor, 0.15);
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

// ─── Draw the head ───
function drawHead(ctx, nosePt, lShoulder, rShoulder, baseColor, highlightColor, isGhost) {
  if (!nosePt) return;

  // Head radius based on shoulder width
  let headRadius = 18;
  if (lShoulder && rShoulder) {
    const sw = Math.sqrt(
      (rShoulder.x - lShoulder.x) ** 2 + (rShoulder.y - lShoulder.y) ** 2
    );
    headRadius = sw * 0.38;
  }

  // Head center is slightly above the nose
  const cx = nosePt.x;
  const cy = nosePt.y - headRadius * 0.15;

  ctx.save();

  // Main head sphere
  const grad = ctx.createRadialGradient(
    cx - headRadius * 0.25, cy - headRadius * 0.25, headRadius * 0.1,
    cx, cy, headRadius
  );
  grad.addColorStop(0, highlightColor);
  grad.addColorStop(0.55, baseColor);
  grad.addColorStop(1, darkenColor(baseColor, 0.35));

  ctx.beginPath();
  ctx.arc(cx, cy, headRadius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = darkenColor(baseColor, 0.2);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Neck — short capsule from head bottom to shoulder midpoint
  if (lShoulder && rShoulder) {
    const neckTopX = cx;
    const neckTopY = cy + headRadius * 0.8;
    const neckBotX = (lShoulder.x + rShoulder.x) / 2;
    const neckBotY = (lShoulder.y + rShoulder.y) / 2;
    drawCapsule(ctx, neckTopX, neckTopY, neckBotX, neckBotY, headRadius * 0.35, baseColor, highlightColor);
  }

  ctx.restore();
}

// ─── Draw hand ───
function drawHand(ctx, wristPt, elbowPt, radius, baseColor, highlightColor) {
  if (!wristPt || !elbowPt) return;

  // Hand extends slightly past the wrist away from the elbow
  const dx = wristPt.x - elbowPt.x;
  const dy = wristPt.y - elbowPt.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const hx = wristPt.x + (dx / len) * radius * 0.5;
  const hy = wristPt.y + (dy / len) * radius * 0.5;

  drawSphere(ctx, hx, hy, radius, baseColor, highlightColor);
}

// ─── Draw foot ───
function drawFoot(ctx, anklePt, kneePt, size, baseColor, highlightColor) {
  if (!anklePt || !kneePt) return;

  // Foot is an oval extending forward from the ankle
  const dx = anklePt.x - kneePt.x;
  const dy = anklePt.y - kneePt.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;

  ctx.save();

  const footCX = anklePt.x + (dx / len) * size * 0.6;
  const footCY = anklePt.y + (dy / len) * size * 0.3;

  // Angle of the foot
  const angle = Math.atan2(dy, dx);

  ctx.translate(footCX, footCY);
  ctx.rotate(angle);

  const grad = ctx.createRadialGradient(-size * 0.15, -size * 0.1, size * 0.05, 0, 0, size * 0.8);
  grad.addColorStop(0, highlightColor);
  grad.addColorStop(0.6, baseColor);
  grad.addColorStop(1, darkenColor(baseColor, 0.3));

  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.8, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = darkenColor(baseColor, 0.2);
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

// ─── Darken a CSS color string ───
function darkenColor(colorStr, amount) {
  // Parse rgba/rgb or hex
  const parsed = parseColor(colorStr);
  if (!parsed) return colorStr;
  const r = Math.max(0, Math.round(parsed.r * (1 - amount)));
  const g = Math.max(0, Math.round(parsed.g * (1 - amount)));
  const b = Math.max(0, Math.round(parsed.b * (1 - amount)));
  return `rgba(${r},${g},${b},${parsed.a})`;
}

function parseColor(str) {
  if (!str) return null;

  // rgba(r,g,b,a)
  let m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1 };

  // hex
  m = str.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (m) return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16), a: 1 };

  // short hex
  m = str.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i);
  if (m) return { r: parseInt(m[1]+m[1], 16), g: parseInt(m[2]+m[2], 16), b: parseInt(m[3]+m[3], 16), a: 1 };

  return null;
}

function lightenColor(colorStr, amount) {
  const parsed = parseColor(colorStr);
  if (!parsed) return colorStr;
  const r = Math.min(255, Math.round(parsed.r + (255 - parsed.r) * amount));
  const g = Math.min(255, Math.round(parsed.g + (255 - parsed.g) * amount));
  const b = Math.min(255, Math.round(parsed.b + (255 - parsed.b) * amount));
  return `rgba(${r},${g},${b},${parsed.a})`;
}

// ════════════════════════════════════════════════════════════
// PUBLIC API
// ════════════════════════════════════════════════════════════

/**
 * Draw a full 3D-looking ghost body (semi-transparent cyan).
 */
export function drawGhostBody(ctx, ghostPose, w, h) {
  if (!ghostPose) return;

  const base = baseUnit(ghostPose, w, h);
  const alpha = 0.35;
  const baseColor   = `rgba(0, 229, 255, ${alpha})`;
  const highlight    = `rgba(120, 255, 255, ${alpha + 0.15})`;

  ctx.save();

  // Outer glow
  ctx.shadowColor = 'rgba(0, 229, 255, 0.25)';
  ctx.shadowBlur = 18;

  // Torso
  const ls = px(ghostPose[LANDMARKS.LEFT_SHOULDER], w, h);
  const rs = px(ghostPose[LANDMARKS.RIGHT_SHOULDER], w, h);
  const lh = px(ghostPose[LANDMARKS.LEFT_HIP], w, h);
  const rh = px(ghostPose[LANDMARKS.RIGHT_HIP], w, h);
  drawTorso(ctx, ls, rs, lh, rh, baseColor, highlight);

  // Limbs
  for (const limb of LIMB_DEFS) {
    if (limb.thickness === 'torso') continue; // torso drawn separately
    const ptA = px(ghostPose[limb.a], w, h);
    const ptB = px(ghostPose[limb.b], w, h);
    if (!ptA || !ptB) continue;
    const r = base * THICKNESS[limb.thickness];
    drawCapsule(ctx, ptA.x, ptA.y, ptB.x, ptB.y, r, baseColor, highlight);
  }

  // Joints
  for (const [idx, sizeMult] of Object.entries(JOINT_SIZES)) {
    const pt = px(ghostPose[idx], w, h);
    if (!pt) continue;
    drawSphere(ctx, pt.x, pt.y, base * sizeMult, baseColor, highlight);
  }

  // Head
  const nose = px(ghostPose[LANDMARKS.NOSE], w, h);
  drawHead(ctx, nose, ls, rs, baseColor, highlight, true);

  // Hands
  const lw = px(ghostPose[LANDMARKS.LEFT_WRIST], w, h);
  const le = px(ghostPose[LANDMARKS.LEFT_ELBOW], w, h);
  const rw = px(ghostPose[LANDMARKS.RIGHT_WRIST], w, h);
  const re = px(ghostPose[LANDMARKS.RIGHT_ELBOW], w, h);
  drawHand(ctx, lw, le, base * 0.16, baseColor, highlight);
  drawHand(ctx, rw, re, base * 0.16, baseColor, highlight);

  // Feet
  const la = px(ghostPose[LANDMARKS.LEFT_ANKLE], w, h);
  const lk = px(ghostPose[LANDMARKS.LEFT_KNEE], w, h);
  const ra = px(ghostPose[LANDMARKS.RIGHT_ANKLE], w, h);
  const rk = px(ghostPose[LANDMARKS.RIGHT_KNEE], w, h);
  drawFoot(ctx, la, lk, base * 0.22, baseColor, highlight);
  drawFoot(ctx, ra, rk, base * 0.22, baseColor, highlight);

  ctx.restore();
}

/**
 * Draw the user's 3D body, color-coded by form score.
 */
export function drawUserBody(ctx, landmarks, w, h, formScore) {
  if (!landmarks || landmarks.length === 0) return;

  // Pick color palette based on form score
  let baseColor, highlight;
  if (formScore >= 80) {
    baseColor = 'rgba(0, 230, 118, 0.9)';    // green
    highlight = 'rgba(150, 255, 200, 0.95)';
  } else if (formScore >= 50) {
    baseColor = 'rgba(255, 171, 0, 0.9)';     // orange
    highlight = 'rgba(255, 220, 120, 0.95)';
  } else {
    baseColor = 'rgba(255, 82, 82, 0.9)';     // red
    highlight = 'rgba(255, 170, 170, 0.95)';
  }

  const pose = landmarks;
  const base = baseUnit(pose, w, h);

  ctx.save();

  // Subtle glow matching body color
  ctx.shadowColor = formScore >= 80
    ? 'rgba(0, 230, 118, 0.35)'
    : formScore >= 50
      ? 'rgba(255, 171, 0, 0.35)'
      : 'rgba(255, 82, 82, 0.35)';
  ctx.shadowBlur = 12;

  // Torso
  const ls = isVisible(pose[LANDMARKS.LEFT_SHOULDER])  ? px(pose[LANDMARKS.LEFT_SHOULDER], w, h)  : null;
  const rs = isVisible(pose[LANDMARKS.RIGHT_SHOULDER]) ? px(pose[LANDMARKS.RIGHT_SHOULDER], w, h) : null;
  const lh = isVisible(pose[LANDMARKS.LEFT_HIP])       ? px(pose[LANDMARKS.LEFT_HIP], w, h)       : null;
  const rh = isVisible(pose[LANDMARKS.RIGHT_HIP])      ? px(pose[LANDMARKS.RIGHT_HIP], w, h)      : null;
  drawTorso(ctx, ls, rs, lh, rh, baseColor, highlight);

  // Limbs
  for (const limb of LIMB_DEFS) {
    if (limb.thickness === 'torso') continue;
    const lmA = pose[limb.a];
    const lmB = pose[limb.b];
    if (!isVisible(lmA) || !isVisible(lmB)) continue;
    const ptA = px(lmA, w, h);
    const ptB = px(lmB, w, h);
    const r = base * THICKNESS[limb.thickness];
    drawCapsule(ctx, ptA.x, ptA.y, ptB.x, ptB.y, r, baseColor, highlight);
  }

  // Joints
  for (const [idx, sizeMult] of Object.entries(JOINT_SIZES)) {
    const lm = pose[idx];
    if (!isVisible(lm)) continue;
    const pt = px(lm, w, h);
    drawSphere(ctx, pt.x, pt.y, base * sizeMult, baseColor, highlight);
  }

  // Head
  const nose = isVisible(pose[LANDMARKS.NOSE]) ? px(pose[LANDMARKS.NOSE], w, h) : null;
  drawHead(ctx, nose, ls, rs, baseColor, highlight, false);

  // Hands
  const lw = isVisible(pose[LANDMARKS.LEFT_WRIST])  ? px(pose[LANDMARKS.LEFT_WRIST], w, h)  : null;
  const le = isVisible(pose[LANDMARKS.LEFT_ELBOW])   ? px(pose[LANDMARKS.LEFT_ELBOW], w, h)  : null;
  const rw = isVisible(pose[LANDMARKS.RIGHT_WRIST])  ? px(pose[LANDMARKS.RIGHT_WRIST], w, h) : null;
  const re = isVisible(pose[LANDMARKS.RIGHT_ELBOW])  ? px(pose[LANDMARKS.RIGHT_ELBOW], w, h) : null;
  drawHand(ctx, lw, le, base * 0.16, baseColor, highlight);
  drawHand(ctx, rw, re, base * 0.16, baseColor, highlight);

  // Feet
  const la = isVisible(pose[LANDMARKS.LEFT_ANKLE]) ? px(pose[LANDMARKS.LEFT_ANKLE], w, h) : null;
  const lk = isVisible(pose[LANDMARKS.LEFT_KNEE])  ? px(pose[LANDMARKS.LEFT_KNEE], w, h)  : null;
  const ra = isVisible(pose[LANDMARKS.RIGHT_ANKLE])? px(pose[LANDMARKS.RIGHT_ANKLE], w, h): null;
  const rk = isVisible(pose[LANDMARKS.RIGHT_KNEE]) ? px(pose[LANDMARKS.RIGHT_KNEE], w, h) : null;
  drawFoot(ctx, la, lk, base * 0.22, baseColor, highlight);
  drawFoot(ctx, ra, rk, base * 0.22, baseColor, highlight);

  ctx.restore();
}
