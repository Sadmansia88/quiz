/* =========================================================
   QUESTIONS — add or edit your own here.
   Each question: q = question text, a = answers array,
   c = index of the correct answer (0 = first answer).
   ========================================================= */
const CATEGORIES = [
  {
    id: "bd",
    name: "Bangladesh",
    emoji: "🇧🇩",
    color: "#3ddc97",
    desc: "History, places and culture",
    questions: [
      { q: "What is the capital of Bangladesh?", a: ["Chattogram", "Dhaka", "Sylhet", "Khulna"], c: 1 },
      { q: "What is the national flower of Bangladesh?", a: ["Rose", "Lotus", "Shapla (water lily)", "Jasmine"], c: 2 },
      { q: "Which animal is the national animal of Bangladesh?", a: ["Elephant", "Royal Bengal Tiger", "Deer", "Leopard"], c: 1 },
      { q: "Which is the world's largest mangrove forest, found in Bangladesh?", a: ["Sundarbans", "Lawachara", "Madhupur", "Ratargul"], c: 0 },
      { q: "Who is known as the National Poet of Bangladesh?", a: ["Rabindranath Tagore", "Jibanananda Das", "Kazi Nazrul Islam", "Sukanta Bhattacharya"], c: 2 },
      { q: "On which date is International Mother Language Day observed?", a: ["26 March", "16 December", "21 February", "14 April"], c: 2 },
      { q: "Cox's Bazar is famous for what?", a: ["Longest natural sea beach", "Highest mountain", "Largest lake", "Oldest mosque"], c: 0 },
      { q: "Which river does the Padma Bridge cross?", a: ["Meghna", "Jamuna", "Karnaphuli", "Padma"], c: 3 }
    ]
  },
  {
    id: "science",
    name: "Science",
    emoji: "🔬",
    color: "#4cc9f0",
    desc: "Space, body and chemistry",
    questions: [
      { q: "What is the chemical formula of water?", a: ["CO₂", "H₂O", "O₂", "NaCl"], c: 1 },
      { q: "Which planet is known as the Red Planet?", a: ["Venus", "Jupiter", "Mars", "Mercury"], c: 2 },
      { q: "Which part of the cell is called the powerhouse of the cell?", a: ["Nucleus", "Ribosome", "Mitochondria", "Vacuole"], c: 2 },
      { q: "How many bones does an adult human body have?", a: ["186", "206", "226", "256"], c: 1 },
      { q: "Which gas do plants absorb for photosynthesis?", a: ["Oxygen", "Nitrogen", "Hydrogen", "Carbon dioxide"], c: 3 },
      { q: "What is the hardest natural substance?", a: ["Gold", "Iron", "Diamond", "Quartz"], c: 2 },
      { q: "What is the chemical symbol for gold?", a: ["Ag", "Au", "Gd", "Go"], c: 1 },
      { q: "Which is the closest star to Earth?", a: ["Proxima Centauri", "Sirius", "The Sun", "Polaris"], c: 2 }
    ]
  },
  {
    id: "code",
    name: "Coding",
    emoji: "💻",
    color: "#ffd84d",
    desc: "HTML, CSS, JS and Git",
    questions: [
      { q: "What does HTML stand for?", a: ["HyperText Markup Language", "High Tech Modern Language", "HyperTransfer Markup Link", "Home Tool Markup Language"], c: 0 },
      { q: "Which language is mainly used to style web pages?", a: ["HTML", "CSS", "Python", "SQL"], c: 1 },
      { q: "Which HTML tag creates a link?", a: ["<link>", "<href>", "<a>", "<url>"], c: 2 },
      { q: "Which CSS symbol selects an element by its id?", a: [".", "#", "*", "&"], c: 1 },
      { q: "Which keyword declares a constant in JavaScript?", a: ["var", "let", "static", "const"], c: 3 },
      { q: "Which Git command uploads your commits to GitHub?", a: ["git pull", "git push", "git clone", "git fork"], c: 1 },
      { q: "What is the binary number 1010 in decimal?", a: ["8", "10", "12", "14"], c: 1 },
      { q: "Which CSS property changes the text color?", a: ["font-color", "text-style", "color", "foreground"], c: 2 }
    ]
  }
];

const TIME_PER_QUESTION = 20;
const RING_LENGTH = 163.36; // 2 * PI * 26

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- state ---------- */
let cat = null;
let questions = [];
let index = 0;
let score = 0;
let streak = 0;
let answered = false;
let timeLeft = TIME_PER_QUESTION;
let timerId = null;
let log = [];

/* ---------- screens ---------- */
function show(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}

/* ---------- start screen ---------- */
function buildTitle() {
  const t = $("title");
  const text = "Ready to quiz?";
  t.textContent = "";
  [...text].forEach((ch, i) => {
    const s = document.createElement("span");
    s.className = ch === " " ? "sp" : "ch";
    s.style.setProperty("--i", i);
    s.textContent = ch === " " ? "\u00A0" : ch;
    s.setAttribute("aria-hidden", "true");
    t.appendChild(s);
  });
}

function buildCategories() {
  const wrap = $("cats");
  wrap.innerHTML = "";
  CATEGORIES.forEach((c, n) => {
    const b = document.createElement("button");
    b.className = "cat";
    b.style.setProperty("--c", c.color);
    b.style.setProperty("--n", n);
    b.innerHTML =
      `<span class="emoji">${c.emoji}</span>` +
      `<h3>${c.name}</h3>` +
      `<p>${c.desc} · ${c.questions.length} questions</p>`;
    b.addEventListener("click", () => startQuiz(c));
    wrap.appendChild(b);
  });
  updateBest();
}

function updateBest() {
  const parts = CATEGORIES.map((c) => {
    const v = store.get("quizzy-best-" + c.id);
    return v !== null ? `${c.name}: ${v}/${c.questions.length}` : null;
  }).filter(Boolean);
  $("best").textContent = parts.length ? "Your best scores — " + parts.join("  |  ") : "";
}

/* ---------- quiz flow ---------- */
function startQuiz(c) {
  cat = c;
  questions = shuffle(c.questions).map((q) => {
    const order = shuffle(q.a.map((text, i) => ({ text, correct: i === q.c })));
    return { q: q.q, options: order };
  });
  index = 0;
  score = 0;
  streak = 0;
  log = [];
  $("score").textContent = 0;
  $("streak").textContent = 0;
  show("quiz");
  renderQuestion();
}

function renderQuestion() {
  answered = false;
  const item = questions[index];

  $("qCount").textContent = `Question ${index + 1} of ${questions.length}`;
  $("progressBar").style.width = (index / questions.length) * 100 + "%";
  $("question").textContent = item.q;
  $("feedback").textContent = "";
  $("feedback").className = "feedback";
  $("nextBtn").hidden = true;
  $("nextBtn").textContent = index === questions.length - 1 ? "See results" : "Next question";

  const card = $("card");
  card.classList.remove("enter");
  void card.offsetWidth; // restart the animation
  card.classList.add("enter");

  const box = $("options");
  box.innerHTML = "";
  item.options.forEach((o, n) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.style.setProperty("--n", n);
    b.innerHTML = `<span class="key">${"ABCD"[n]}</span><span></span>`;
    b.lastChild.textContent = o.text;
    b.addEventListener("click", () => choose(n));
    box.appendChild(b);
  });

  startTimer();
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = TIME_PER_QUESTION;
  const ring = $("ring");
  const timer = ring.closest(".timer");

  // reset ring with no transition, then let it animate
  ring.style.transition = "none";
  ring.style.strokeDashoffset = 0;
  void ring.getBoundingClientRect();
  ring.style.transition = "";
  timer.classList.remove("low");
  $("time").textContent = timeLeft;

  timerId = setInterval(() => {
    timeLeft--;
    $("time").textContent = timeLeft;
    ring.style.strokeDashoffset = RING_LENGTH * (1 - timeLeft / TIME_PER_QUESTION);
    if (timeLeft <= 5) timer.classList.add("low");
    if (timeLeft <= 0) {
      clearInterval(timerId);
      choose(-1); // time ran out
    }
  }, 1000);
}

function choose(n) {
  if (answered) return;
  answered = true;
  clearInterval(timerId);
  $("ring").closest(".timer").classList.remove("low");

  const item = questions[index];
  const buttons = [...document.querySelectorAll(".opt")];
  const correctIndex = item.options.findIndex((o) => o.correct);
  const isRight = n === correctIndex;

  buttons.forEach((b, i) => {
    b.disabled = true;
    if (i === correctIndex) b.classList.add("correct");
    else if (i === n) b.classList.add("wrong");
    else b.classList.add("dim");
  });

  const fb = $("feedback");
  if (isRight) {
    score++;
    streak++;
    fb.textContent = streak >= 3 ? `Correct! ${streak} in a row 🔥` : "Correct!";
    fb.classList.add("good");
    bump("score", score);
    bump("streak", streak);
  } else {
    streak = 0;
    fb.textContent = n === -1 ? "Time's up! The right answer is highlighted." : "Not quite. The right answer is highlighted.";
    fb.classList.add("bad");
    $("streak").textContent = 0;
  }

  log.push({
    q: item.q,
    picked: n === -1 ? null : item.options[n].text,
    right: item.options[correctIndex].text,
    ok: isRight
  });

  $("progressBar").style.width = ((index + 1) / questions.length) * 100 + "%";
  $("nextBtn").hidden = false;
  $("nextBtn").focus({ preventScroll: true });
}

function bump(id, value) {
  const el = $(id);
  el.textContent = value;
  el.classList.remove("bump");
  void el.offsetWidth;
  el.classList.add("bump");
}

function next() {
  if (index < questions.length - 1) {
    index++;
    renderQuestion();
  } else {
    finish();
  }
}

/* ---------- results ---------- */
function finish() {
  clearInterval(timerId);
  show("result");

  const total = questions.length;
  $("finalTotal").textContent = total;
  countUp($("finalScore"), score);

  const pct = score / total;
  let msg = "Keep practising — you'll get there!";
  if (pct === 1) msg = "Perfect score! 🏆 Unbeatable.";
  else if (pct >= 0.75) msg = "Great job! 🎉";
  else if (pct >= 0.5) msg = "Good effort — a bit more and you're there.";
  $("resultMsg").textContent = msg;

  const key = "quizzy-best-" + cat.id;
  const prev = parseInt(store.get(key), 10);
  if (isNaN(prev) || score > prev) {
    store.set(key, score);
    $("resultLabel").textContent = isNaN(prev) ? `${cat.name} · your score` : `${cat.name} · new personal best!`;
  } else {
    $("resultLabel").textContent = `${cat.name} · your score`;
  }
  updateBest();

  const list = $("review");
  list.innerHTML = "";
  log.forEach((r, n) => {
    const li = document.createElement("li");
    li.className = r.ok ? "ok" : "";
    li.style.setProperty("--n", n);
    const picked = r.picked === null ? "No answer (time ran out)" : r.picked;
    li.innerHTML =
      `<div class="rq"></div>` +
      `<div class="ra">Your answer: <b></b>` +
      (r.ok ? "" : ` · Correct: <b></b>`) +
      `</div>`;
    li.querySelector(".rq").textContent = `${n + 1}. ${r.q}`;
    const bs = li.querySelectorAll("b");
    bs[0].textContent = picked;
    if (bs[1]) bs[1].textContent = r.right;
    list.appendChild(li);
  });

  if (pct >= 0.6 && !reduceMotion) confetti();
}

function countUp(el, to) {
  if (reduceMotion || to === 0) { el.textContent = to; return; }
  let cur = 0;
  el.textContent = 0;
  const step = setInterval(() => {
    cur++;
    el.textContent = cur;
    if (cur >= to) clearInterval(step);
  }, 120);
}

/* ---------- confetti ---------- */
function confetti() {
  const canvas = $("confetti");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#ffd84d", "#ff5d73", "#3ddc97", "#4cc9f0", "#ffffff"];
  const bits = Array.from({ length: 140 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.5,
    w: 6 + Math.random() * 8,
    h: 8 + Math.random() * 10,
    vx: -2 + Math.random() * 4,
    vy: 2 + Math.random() * 4,
    r: Math.random() * Math.PI,
    vr: -0.2 + Math.random() * 0.4,
    c: colors[Math.floor(Math.random() * colors.length)]
  }));
  let frames = 0;
  (function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    bits.forEach((b) => {
      b.x += b.vx;
      b.y += b.vy;
      b.r += b.vr;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.r);
      ctx.fillStyle = b.c;
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    });
    if (++frames < 220) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })();
}

/* ---------- events ---------- */
$("nextBtn").addEventListener("click", next);
$("againBtn").addEventListener("click", () => startQuiz(cat));
$("homeBtn").addEventListener("click", () => show("start"));
$("quitBtn").addEventListener("click", () => {
  clearInterval(timerId);
  show("start");
});

// keyboard: A–D or 1–4 to answer, Enter to continue
document.addEventListener("keydown", (e) => {
  if (!$("quiz").classList.contains("active")) return;
  const k = e.key.toLowerCase();
  const map = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 };
  if (!answered && k in map && map[k] < questions[index].options.length) {
    choose(map[k]);
  } else if (answered && (k === "enter" || k === "arrowright")) {
    e.preventDefault();
    next();
  }
});

/* ---------- init ---------- */
buildTitle();
buildCategories();
