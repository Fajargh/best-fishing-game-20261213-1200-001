// fishArt.js — drawing each species true to kind: silhouette, pattern, fins and eye.
// One painter, parameterised by the species table, so a pike never looks like a carp.

const BODY_DEPTH = { slim: 0.30, deep: 0.52, round: 0.46, broad: 0.34, long: 0.26, eel: 0.17, armored: 0.34 };
const HEAD_POINT = { slim: 0.5, deep: 0.55, round: 0.6, broad: 0.75, long: 0.28, eel: 0.45, armored: 0.4 };

// Body outline as a closed path centred on (0,0), nose toward +x, length 1.
function bodyPath(ctx, shape, wag) {
  const d = BODY_DEPTH[shape] || 0.4;
  const nose = HEAD_POINT[shape] || 0.5;
  ctx.beginPath();
  ctx.moveTo(0.5, 0);
  ctx.bezierCurveTo(0.5 - nose * 0.3, -d * 0.62, 0.05, -d * 0.55, -0.34, -d * 0.30 + wag);
  ctx.bezierCurveTo(-0.46, -d * 0.18 + wag, -0.46, d * 0.18 + wag, -0.34, d * 0.30 + wag);
  ctx.bezierCurveTo(0.05, d * 0.55, 0.5 - nose * 0.3, d * 0.58, 0.5, 0);
  ctx.closePath();
}

function tailPath(ctx, shape, wag) {
  const spread = shape === 'eel' ? 0.10 : shape === 'deep' ? 0.24 : shape === 'round' ? 0.20 : 0.19;
  ctx.beginPath();
  ctx.moveTo(-0.40, wag * 0.8);
  ctx.quadraticCurveTo(-0.62, -spread + wag, -0.66, -spread * 1.15 + wag);
  ctx.quadraticCurveTo(-0.56, wag, -0.66, spread * 1.15 + wag);
  ctx.quadraticCurveTo(-0.62, spread + wag, -0.40, wag * 0.8);
  ctx.closePath();
}

function pattern(ctx, species, wag) {
  const d = BODY_DEPTH[species.shape] || 0.4;
  ctx.save();
  bodyPath(ctx, species.shape, wag);
  ctx.clip();
  if (species.pattern === 'bars') {
    ctx.fillStyle = 'rgba(90,40,10,0.45)';
    for (let i = 0; i < 5; i++) ctx.fillRect(0.22 - i * 0.15, -d, 0.055, d * 2);
  } else if (species.pattern === 'stripe') {
    ctx.fillStyle = 'rgba(40,70,40,0.55)';
    ctx.fillRect(-0.5, -0.035, 1, 0.07);
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = 'rgba(240,248,225,0.55)';
    for (let i = 0; i < 30; i++) {
      const x = 0.38 - (i % 10) * 0.09, y = Math.sin(i * 2.7) * d * 0.34;
      ctx.beginPath(); ctx.arc(x, y, 0.014, 0, 7); ctx.fill();
    }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(110,80,20,0.5)';
    ctx.lineWidth = 0.012;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
      ctx.beginPath();
      ctx.arc(0.34 - c * 0.1 + (r % 2) * 0.05, -d * 0.36 + r * d * 0.24, 0.055, 0.2, 2.9);
      ctx.stroke();
    }
  } else if (species.pattern === 'patches') {
    ctx.fillStyle = species.back;
    const blobs = [[0.28, -0.1, 0.16], [0.02, 0.08, 0.19], [-0.24, -0.08, 0.15], [-0.4, 0.05, 0.1]];
    for (const [x, y, r] of blobs) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.72, 0.4, 0, 7); ctx.fill(); }
  } else if (species.pattern === 'mottle') {
    ctx.fillStyle = 'rgba(20,30,38,0.35)';
    for (let i = 0; i < 18; i++) {
      const x = 0.4 - (i % 7) * 0.13, y = Math.cos(i * 3.1) * d * 0.3;
      ctx.beginPath(); ctx.ellipse(x, y, 0.06, 0.035, i, 0, 7); ctx.fill();
    }
  } else if (species.pattern === 'plates') {
    ctx.fillStyle = 'rgba(235,228,205,0.85)';
    for (let i = 0; i < 7; i++) {
      const x = 0.34 - i * 0.12;
      ctx.beginPath();
      ctx.moveTo(x, -d * 0.3); ctx.lineTo(x + 0.045, 0); ctx.lineTo(x, d * 0.3); ctx.lineTo(x - 0.045, 0);
      ctx.closePath(); ctx.fill();
    }
  } else if (species.pattern === 'sheen') {
    const grad = ctx.createLinearGradient(0, -d, 0, d);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.45, 'rgba(230,238,255,0.55)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(-0.5, -d, 1, d * 2);
  }
  ctx.restore();
}

// Draw a fish of `length` px at (x, y), facing `dir` (+1 right, -1 left), tail wagging with t.
// opts: { silhouette: 0..1 darken toward a shadow, tilt: radians, alpha }
export function drawFish(ctx, species, x, y, length, dir, t, opts = {}) {
  const wag = Math.sin(t * 7 + x * 0.01) * 0.045;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((opts.tilt || 0) * dir);
  ctx.scale(dir * length, length);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  const d = BODY_DEPTH[species.shape] || 0.4;

  // Tail and fins first, body over their roots.
  ctx.fillStyle = species.fin;
  tailPath(ctx, species.shape, wag);
  ctx.fill();
  ctx.beginPath(); // dorsal fin
  ctx.moveTo(0.16, -d * 0.42);
  ctx.quadraticCurveTo(-0.02, -d * (species.shape === 'deep' ? 0.95 : 0.70), -0.24, -d * 0.34 + wag);
  ctx.quadraticCurveTo(-0.02, -d * 0.5, 0.16, -d * 0.42);
  ctx.fill();
  ctx.beginPath(); // pectoral fin, rowing
  const row = Math.sin(t * 5 + 1) * 0.08;
  ctx.moveTo(0.24, d * 0.18);
  ctx.quadraticCurveTo(0.08, d * (0.55 + row), 0.02, d * 0.62);
  ctx.quadraticCurveTo(0.16, d * 0.34, 0.24, d * 0.18);
  ctx.fill();

  // Body: back colour above, belly below, blended through the flank.
  const grad = ctx.createLinearGradient(0, -d * 0.6, 0, d * 0.6);
  grad.addColorStop(0, species.back);
  grad.addColorStop(0.45, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  bodyPath(ctx, species.shape, wag);
  ctx.fill();
  pattern(ctx, species, wag);

  // Gill curve and mouth.
  ctx.strokeStyle = 'rgba(30,40,40,0.45)';
  ctx.lineWidth = 0.014;
  ctx.beginPath();
  ctx.arc(0.30, 0, d * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.5, 0.01);
  ctx.quadraticCurveTo(0.44, 0.045, 0.40, 0.03);
  ctx.stroke();

  // Catfish whiskers, sturgeon barbels.
  if (species.shape === 'broad' || species.shape === 'armored') {
    ctx.strokeStyle = 'rgba(40,50,55,0.8)';
    ctx.lineWidth = 0.012;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0.47, 0.03 * s);
      ctx.quadraticCurveTo(0.62, 0.10 * s, 0.58, 0.22 * s);
      ctx.stroke();
    }
  }

  // Eye with a glint.
  ctx.fillStyle = '#14202a';
  ctx.beginPath(); ctx.arc(0.36, -d * 0.16, 0.029, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(0.370, -d * 0.185, 0.010, 0, 7); ctx.fill();

  if (opts.silhouette) {
    ctx.globalAlpha = opts.silhouette;
    ctx.fillStyle = '#0d2c3e';
    tailPath(ctx, species.shape, wag); ctx.fill();
    bodyPath(ctx, species.shape, wag); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
