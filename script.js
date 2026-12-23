// ===== Change these =====
const NAME = "My love";
const LETTER = `Every flower here is a reason I'm glad you're mine.
I could never plant enough of them.

Yours, always`;
// ========================

document.getElementById("title").textContent = NAME;
const letter = document.getElementById("letter");
const button = document.getElementById("open");
letter.textContent = LETTER;
button.onclick = () => {
  letter.hidden = !letter.hidden;
  button.textContent = letter.hidden ? "Open my letter" : "Close my letter";
  button.setAttribute("aria-expanded", !letter.hidden);
};

const canvas = document.getElementById("garden");
const ctx = canvas.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const COLORS = ["#ff7a93", "#ffb3c7", "#c9a7ff", "#ffd166", "#ff9f7a", "#fff0f5"];
const random = (a, b) => a + Math.random() * (b - a);
const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];
let W, H, flowers = [];

function resize() {
  const ratio = window.devicePixelRatio || 1;
  W = innerWidth; H = innerHeight;
  canvas.width = W * ratio; canvas.height = H * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

// x and height are fractions of the screen, so rotating a phone still works
function plant(x, height, delay = 0) {
  flowers.push({ x, height, color: pick(), size: random(16, 32),
    petals: Math.floor(random(5, 9)), phase: random(0, 6),
    born: performance.now() + delay });
  if (flowers.length > 80) flowers.shift();
}

function ellipse(x, y, rx, ry, angle, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fill();
}

function drawFlower(f, now) {
  const age = still ? 10 : (now - f.born) / 1000;
  if (age < 0) return;
  const grow = 1 - Math.pow(1 - Math.min(age / 2, 1), 3); // stem first
  const bloom = Math.max(0, Math.min((age - 1.4) / 1.2, 1)); // then petals
  const sway = still ? 0 : Math.sin(now / 1100 + f.phase) * 8;
  const baseX = f.x * W;
  const x = baseX + sway * grow;
  const y = H - f.height * H * grow;

  ctx.strokeStyle = "#5f9e7a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(baseX, H);
  ctx.quadraticCurveTo(baseX - sway, (H + y) / 2, x, y);
  ctx.stroke();
  ellipse(baseX + 9, (H + y) / 2 + 12, 12 * grow, 5 * grow, -0.6, "#6fb58b");

  const s = f.size * bloom;
  for (let i = 0; i < f.petals; i++) {
    const a = (i / f.petals) * Math.PI * 2 + sway / 60;
    ellipse(x + Math.cos(a) * s * .6, y + Math.sin(a) * s * .6, s * .65, s * .36, a, f.color);
  }
  ellipse(x, y, s * .32, s * .32, 0, "#f6b73c");
}

const falling = Array.from({ length: still ? 0 : 25 }, () => ({
  x: Math.random(), y: Math.random(), speed: random(.0004, .0012), color: pick()
}));

function frame(now) {
  ctx.clearRect(0, 0, W, H);
  for (const p of falling) {
    p.y = (p.y + p.speed) % 1;
    ellipse(p.x * W + Math.sin(now / 900 + p.y * 12) * 25, p.y * H, 6, 3.5, now / 700 + p.x * 9, p.color);
  }
  flowers.forEach(f => drawFlower(f, now));
  if (!still) requestAnimationFrame(frame);
}

canvas.addEventListener("pointerdown", e => {
  plant(e.clientX / W, Math.max(.05, 1 - e.clientY / H));
  if (still) frame(performance.now());
});
addEventListener("resize", () => { resize(); if (still) frame(0); });

resize();
for (let i = 0; i < 16; i++) plant((i + .5) / 16, random(.08, .32), i * 150);
requestAnimationFrame(frame);
