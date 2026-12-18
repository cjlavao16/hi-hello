
const COLORS = {
  o: "#6b1d54", // outline
  r: "#ff4d88", // main pink-red
  p: "#ff8db5", // light pink
  h: "#ffe0ef", // highlight
  d: "#d02a68", // shade
};

const HEART = [
  "..ooo.....ooo..",
  ".ohhpo...oprro.",
  "ohhpprrorrrrrdo",
  "ohprrrrrrrrrrdo",
  "oprrrrrrrrrrrdo",
  "orrrrrrrrrrrrdo",
  "orrrrrrrrrrrddo",
  ".orrrrrrrrrrdo.",
  "..orrrrrrrddo..",
  "...orrrrrddo...",
  "....orrrddo....",
  ".....orddo.....",
  "......odo......",
  ".......o.......",
];

const MINI_HEART = [
  ".xx.xx.",
  "xxxxxxx",
  "xxxxxxx",
  ".xxxxx.",
  "..xxx..",
  "...x...",
];

const SPARKLE = [
  ".x.",
  "xxx",
  ".x.",
];


function pixelShadow(map, colors) {
  const shadows = [];
  map.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const color = typeof colors === "string" ? (ch === "x" ? colors : null) : colors[ch];
      if (color) shadows.push(`calc(var(--px) * ${x}) calc(var(--px) * ${y}) 0 ${color}`);
    });
  });
  return shadows.join(",");
}

const rand = (min, max) => Math.random() * (max - min) + min;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const POP_COLORS = ["#ff4d88", "#ff8db5", "#ffe0ef", "#c9a8ff", "#ffd84d"];


const intro = document.getElementById("intro");
const main = document.getElementById("main");
const introHeart = document.getElementById("introHeart");
const startBtn = document.getElementById("startBtn");
const heart = document.getElementById("heart");
const bounce = document.getElementById("bounce");
const musicBtn = document.getElementById("musicBtn");


document.getElementById("introPx").style.boxShadow = pixelShadow(HEART, COLORS);
document.getElementById("bigPx").style.boxShadow = pixelShadow(HEART, COLORS);


const starsBox = document.getElementById("stars");
for (let i = 0; i < 50; i++) {
  const star = document.createElement("div");
  const size = pick([2, 3, 4]);
  star.className = "star " + pick(["", "", "pink", "lilac"]);
  star.style.cssText =
    `left:${rand(0, 100)}%;top:${rand(0, 100)}%;width:${size}px;height:${size}px;` +
    `animation-delay:${rand(0, 2)}s;animation-duration:${rand(1.4, 3)}s;`;
  starsBox.appendChild(star);
}


const sparklesBox = document.getElementById("sparkles");
for (let i = 0; i < 12; i++) {
  const angle = (i / 12) * Math.PI * 2 + rand(-0.2, 0.2);
  const radius = rand(40, 50);
  const s = document.createElement("div");
  s.className = "sparkle";
  s.style.left = `${50 + Math.cos(angle) * radius}%`;
  s.style.top = `${50 + Math.sin(angle) * radius}%`;
  s.style.animationDelay = `${rand(0, 1.4)}s`;
  s.style.boxShadow = pixelShadow(SPARKLE, pick(["#ffe0ef", "#c9a8ff", "#ffd84d"]));
  sparklesBox.appendChild(s);
}


let started = false;
function startExperience() {
  if (started) return;
  started = true;
  intro.classList.add("leave");
  setTimeout(() => {
    intro.classList.add("hidden");
    main.classList.remove("hidden");
    main.classList.add("enter");
  }, 600);
}
introHeart.addEventListener("click", startExperience);
startBtn.addEventListener("click", startExperience);


function sparkleExplosion(x, y) {
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("div");
    const angle = (i / 16) * Math.PI * 2;
    const dist = rand(80, 170);
    p.className = "particle";
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.background = pick(POP_COLORS);
    p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    p.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
    document.body.appendChild(p);
    p.addEventListener("animationend", () => p.remove());
  }
}

function floatingHearts(x, y) {
  for (let i = 0; i < 4; i++) {
    const h = document.createElement("div");
    h.className = "mini";
    h.style.left = `${x + rand(-60, 60)}px`;
    h.style.top = `${y + rand(-20, 40)}px`;
    h.style.setProperty("--sx", `${rand(-40, 40)}px`);
    h.style.animationDelay = `${i * 0.12}s`;
    h.style.boxShadow = pixelShadow(MINI_HEART, pick(["#ff4d88", "#ff8db5", "#c9a8ff"]));
    document.body.appendChild(h);
    h.addEventListener("animationend", () => h.remove());
  }
}

heart.addEventListener("click", () => {
  
  bounce.classList.remove("bouncing");
  void bounce.offsetWidth;
  bounce.classList.add("bouncing");

  const rect = heart.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  sparkleExplosion(x, y);
  floatingHearts(x, y);
});


let lastTrail = 0;
document.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  const now = performance.now();
  if (now - lastTrail < 45) return;
  lastTrail = now;
  const t = document.createElement("div");
  t.className = "trail";
  t.style.left = `${e.clientX}px`;
  t.style.top = `${e.clientY}px`;
  t.style.background = pick(["#ff8db5", "#c9a8ff", "#ffe0ef"]);
  document.body.appendChild(t);
  t.addEventListener("animationend", () => t.remove());
});


const MELODY = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46,
                493.88, 587.33, 783.99, 587.33, 523.25, 659.25, 783.99, 1046.5];
const BASS = [130.81, 146.83, 123.47, 130.81];
let audioCtx = null;
let musicTimer = null;
let step = 0;

function playNote(freq, length, volume) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "square";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + length);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + length);
}

function tick() {
  playNote(MELODY[step % MELODY.length], 0.2, 0.04);
  if (step % 4 === 0) playNote(BASS[(step / 4) % BASS.length], 0.45, 0.05);
  step++;
}

musicBtn.addEventListener("click", () => {
  const turningOn = !musicTimer;
  if (turningOn) {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume();
    musicTimer = setInterval(tick, 230);
  } else {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  musicBtn.textContent = turningOn ? "MUSIC: ON" : "MUSIC: OFF";
  musicBtn.setAttribute("aria-pressed", String(turningOn));
});
