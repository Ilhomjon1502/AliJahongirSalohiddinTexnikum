// Tungi / kunduzgi rejim
// Bu qism sahifa chizilishidan oldin ishlaydi, shuning uchun ekran "miltillamaydi"
const root = document.documentElement;
root.classList.add("js");

function getSavedTheme() {
  try { return localStorage.getItem("theme"); } catch (e) { return null; }
}

function saveTheme(theme) {
  try { localStorage.setItem("theme", theme); } catch (e) {}
}

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  const btn = document.getElementById("themeToggle");
  if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
}

// Tanlanmagan bo'lsa, qurilma sozlamasiga qaraladi
applyTheme(getSavedTheme() || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Element ekranga chiqqanda bir marta chaqiriladi
function onVisible(el, fn, threshold = 0.25) {
  if (!el) return;
  if (!("IntersectionObserver" in window)) { fn(); return; }
  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { io.disconnect(); fn(); }
  }, { threshold });
  io.observe(el);
}

// Sonni silliq o'zgartirish
function animateNumber(el, to, duration = 900, format = n => Math.round(n)) {
  const from = parseFloat(el.dataset.current || 0);
  el.dataset.current = to;
  cancelAnimationFrame(el.frame);
  if (reduceMotion) { el.textContent = format(to); return; }
  const start = performance.now();
  function step(now) {
    const p = Math.max(0, Math.min((now - start) / duration, 1));
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = format(from + (to - from) * eased);
    if (p < 1) el.frame = requestAnimationFrame(step);
  }
  el.frame = requestAnimationFrame(step);
}

const formatThousands = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("themeToggle");
  applyTheme(root.getAttribute("data-theme"));
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    saveTheme(next);
    btn.classList.remove("spin");
    void btn.offsetWidth;
    btn.classList.add("spin");
  });

  document.getElementById("yearNow").textContent = new Date().getFullYear();
  // Kamaytirilgan harakat: SVG ichidagi nuqtalar ham to'xtaydi
  if (reduceMotion) document.getElementById("roads").pauseAnimations();

  initMenu();
  initTyped();
  initCounters();
  initRibbon();
  initPathCards();
  initCompare();
  initChart();
  initCalc();
  initQuiz();
  initPlans();
  initReveal();
  initGallery();
  initScroll();
});

// Telefondagi menyu
function initMenu() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("navLinks");
  const set = open => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
  };
  toggle.addEventListener("click", () => set(!nav.classList.contains("open")));
  nav.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  document.addEventListener("click", e => { if (!e.target.closest("header")) set(false); });
}

// Sarlavhadagi so'zni almashtirib yozish effekti
function initTyped() {
  const el = document.getElementById("typed");
  const words = [
    { text: "dasturlash", color: "var(--j-ink)" },
    { text: "xavfsizlik", color: "var(--a-ink)" },
    { text: "London", color: "var(--s-ink)" }
  ];
  el.style.color = words[0].color;
  if (reduceMotion) return;
  let w = 0, i = words[0].text.length, deleting = true;
  function tick() {
    const word = words[w].text;
    if (deleting) {
      i--;
      el.textContent = word.slice(0, i);
      if (i === 0) {
        deleting = false;
        w = (w + 1) % words.length;
        el.style.color = words[w].color;
      }
      setTimeout(tick, 55);
    } else {
      const next = words[w].text;
      i++;
      el.textContent = next.slice(0, i);
      if (i === next.length) { deleting = true; setTimeout(tick, 2200); }
      else setTimeout(tick, 95);
    }
  }
  setTimeout(tick, 2200);
}

function initCounters() {
  document.querySelectorAll("[data-count]").forEach(el => {
    onVisible(el, () => animateNumber(el, +el.dataset.count, 1200));
  });
}

// Lenta uzluksiz aylanadi: bitta to'plam ekrandan keng bo'lguncha to'ldiriladi,
// keyin aynan o'sha to'plam ikkinchi marta qo'yiladi
function initRibbon() {
  const track = document.getElementById("ribbonTrack");
  const set = track.querySelector(".ribbon-set");
  const original = set.innerHTML;
  let lastWidth = 0;
  function build() {
    if (innerWidth === lastWidth) return;
    lastWidth = innerWidth;
    track.querySelectorAll(".ribbon-set + .ribbon-set").forEach(el => el.remove());
    set.innerHTML = original;
    // Chegara: uslublar yuklanmay qolsa ham sikl cheksiz aylanmaydi
    for (let n = 0; n < 8 && set.offsetWidth < innerWidth; n++) set.insertAdjacentHTML("beforeend", original);
    const copy = set.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.appendChild(copy);
    track.style.animationDuration = set.offsetWidth / 45 + "s";
  }
  build();
  addEventListener("resize", build);
  if (document.fonts) document.fonts.ready.then(() => { lastWidth = 0; build(); });
}

function initReveal() {
  const items = document.querySelectorAll(".hero-grid > div, .section-head, .member, .path-card, .compare, .hobby, .chart-card, .calc, .quiz, .contact-box");
  if (!("IntersectionObserver" in window) || reduceMotion) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  items.forEach(el => {
    // Yonma-yon elementlar birin-ketin chiqadi
    const index = [...el.parentElement.children].indexOf(el);
    el.style.setProperty("--d", Math.min(index, 4) * 0.12 + "s");
    el.classList.add("reveal");
    observer.observe(el);
  });
}

// Aylanuvchi kartalar
function initPathCards() {
  document.querySelectorAll(".path-card").forEach(card => {
    const toggle = () => card.setAttribute("aria-pressed", card.classList.toggle("flipped"));
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });
}

function initCompare() {
  const el = document.querySelector(".compare");
  onVisible(el, () => el.classList.add("in"));
}

// 5 yillik grafik: taxminiy model
const model = {
  d: t => 5 + 90 * Math.pow(t / 5, 0.85),
  w: t => 5 + 62 * (1 - Math.exp(-t / 2.6)),
  l: t => 5 + 30 * (1 - Math.exp(-t / 1.6))
};

function initChart() {
  const X0 = 50, X1 = 620, Y0 = 260, Y1 = 20, YEARS = 5;
  const sx = t => X0 + (X1 - X0) * t / YEARS;
  const sy = v => Y0 - (Y0 - Y1) * v / 100;
  const ns = "http://www.w3.org/2000/svg";
  const $ = id => document.getElementById(id);

  const grid = $("chartGrid");
  const add = (tag, attrs, text) => {
    const el = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    if (text !== undefined) el.textContent = text;
    grid.appendChild(el);
  };
  [0, 25, 50, 75, 100].forEach(v => {
    add("line", { x1: X0, x2: X1, y1: sy(v), y2: sy(v) });
    add("text", { x: X0 - 10, y: sy(v) + 5, "text-anchor": "end" }, v);
  });
  for (let t = 0; t <= YEARS; t++) {
    add("text", { x: sx(t), y: Y0 + 28, "text-anchor": t === YEARS ? "end" : "middle" }, t === 0 ? "Bugun" : t + "-yil");
  }

  const lines = {};
  Object.keys(model).forEach(key => {
    const path = $("line" + key.toUpperCase());
    let d = "";
    for (let i = 0; i <= 100; i++) {
      const t = i / 100 * YEARS;
      d += (i ? "L" : "M") + sx(t).toFixed(1) + " " + sy(model[key](t)).toFixed(1);
    }
    path.setAttribute("d", d);
    // Chiziq chizilish animatsiyasi uchun tayyorlash
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = reduceMotion ? 0 : len;
    lines[key] = path;
  });

  const slider = $("year");
  const cursor = $("cursorLine");
  const label = $("yearLabel");
  const hint = $("yearHint");

  function update() {
    const t = +slider.value;
    cursor.setAttribute("x1", sx(t)); cursor.setAttribute("x2", sx(t));
    label.textContent = String(+t.toFixed(1)).replace(".", ",");
    if (t === 0) hint.textContent = "— hamma bir nuqtadan boshlaydi";
    else if (t < 1.5) hint.textContent = "— farq endi sezilyapti";
    else if (t < 3.5) hint.textContent = "— muntazam mashq oldinga olib chiqadi";
    else hint.textContent = "— farq juda katta";

    Object.keys(model).forEach(key => {
      const v = model[key](t);
      $("pt" + key.toUpperCase()).setAttribute("cx", sx(t));
      $("pt" + key.toUpperCase()).setAttribute("cy", sy(v));
      $("v" + key.toUpperCase()).textContent = Math.round(v);
    });
  }

  // Foydalanuvchi slayderga tegsa, avtomatik yurish darhol to'xtaydi
  let touched = false;
  ["pointerdown", "keydown", "input"].forEach(type => slider.addEventListener(type, () => { touched = true; }));
  slider.addEventListener("input", update);
  update();

  onVisible($("chart"), () => {
    Object.values(lines).forEach((path, i) => {
      path.style.transition = `stroke-dashoffset 1.8s cubic-bezier(.4, 0, .2, 1) ${i * 0.25}s`;
      path.style.strokeDashoffset = 0;
    });
    // Slayder o'zi bir marta 0 dan 5 gacha yurib chiqadi
    if (reduceMotion || touched) return;
    const start = performance.now() + 600;
    function run(now) {
      if (touched) return;
      const p = Math.max(0, Math.min((now - start) / 2600, 1));
      slider.value = (YEARS * (1 - Math.pow(1 - p, 2))).toFixed(1);
      update();
      if (p < 1) requestAnimationFrame(run);
    }
    requestAnimationFrame(run);
  }, 0.4);
}

// Mashq soatlari kalkulyatori
function initCalc() {
  const input = document.getElementById("hours");
  const label = document.getElementById("hoursLabel");
  const total = document.getElementById("totalHours");
  const yearsText = document.getElementById("yearsText");
  const bar = document.getElementById("levelBar");
  const text = document.getElementById("levelText");
  // [chegara, matn]: yig'ilgan soat chegaradan kam bo'lsa, shu matn chiqadi
  const levels = [
    [1, "Mashqsiz ko'nikma o'smaydi. 😐"],
    [400, "Tanishuv bosqichi — yaxshi boshlanish."],
    [900, "Asoslarni egallaysiz. 📘"],
    [1800, "Mustaqil kichik loyihalar qila olasiz. 🛠️"],
    [3500, "Birinchi ishga jiddiy tayyorgarlik. 💼"],
    [Infinity, "Kuchli portfolio va katta tajriba! 🏆"]
  ];
  function update() {
    const h = +input.value;
    const years = +document.querySelector('input[name="years"]:checked').value;
    const sum = h * 365 * years;
    label.textContent = String(h).replace(".", ",");
    yearsText.textContent = years;
    animateNumber(total, sum, 500, formatThousands);
    bar.style.width = Math.min(sum / 3500, 1) * 100 + "%";
    text.textContent = levels.find(([max]) => sum < max)[1] + (h > 6 ? " Dam olishni ham unutmang!" : "");
  }
  total.dataset.current = 1460;
  input.addEventListener("input", update);
  document.querySelectorAll('input[name="years"]').forEach(r => r.addEventListener("change", update));
  onVisible(input, update);
}

// Mini test: a — ichki ishlar, s — xalqaro (London), j — dasturchi
const questions = [
  {
    q: "Kompyuterda nima qilish sizga eng qiziq?",
    a: [["Tizimlarni himoyalash va zaif joylarni topish", "a"], ["Chet ellik odamlar bilan loyihada ishlash", "s"], ["Sayt yoki dastur yaratish", "j"]]
  },
  {
    q: "Bo'sh vaqtda qaysi birini tanlaysiz?",
    a: [["Strategiya va diqqat talab qiladigan o'yin", "a"], ["Inglizcha video yoki film", "s"], ["Kod yozib, o'z g'oyamni sinash", "j"]]
  },
  {
    q: "Jamoada odatda qaysi vazifani olasiz?",
    a: [["Tartib va xavfsizlikni nazorat qilaman", "a"], ["Muzokara va muloqotni o'z zimmamga olaman", "s"], ["Texnik qismini o'zim yasayman", "j"]]
  },
  {
    q: "Qaysi yangilik sizni ko'proq qiziqtiradi?",
    a: [["Internet firibgarlari qanday fosh qilingani", "a"], ["Chet elda o'qish va ishlash imkoniyatlari", "s"], ["Yangi dasturlash vositasi chiqqani", "j"]]
  },
  {
    q: "Qaysi fanga ko'proq vaqt ajratardingiz?",
    a: [["Tarmoqlar va huquq asoslari", "a"], ["Ingliz tili", "s"], ["Algoritmlar va matematika", "j"]]
  },
  {
    q: "5 yildan keyin o'zingizni qayerda ko'rasiz?",
    a: [["Odamlar xavfsizligi uchun xizmatda", "a"], ["Xorijdagi katta shaharda ishlayapman", "s"], ["Kuchli dasturchi sifatida", "j"]]
  }
];

const results = {
  a: { emoji: "🛡️", title: "IT va ichki ishlar yo'li", text: "Sizda hushyorlik va mas'uliyat kuchli. Tarmoqlar va kiberxavfsizlik asoslaridan boshlang." },
  s: { emoji: "🌍", title: "Xalqaro yo'l", text: "Sizni keng dunyo qiziqtiradi. Har kuni ingliz tili bilan shug'ullaning va IT ko'nikmani chuqurlashtiring." },
  j: { emoji: "💻", title: "Dasturchi yo'li", text: "Yaratishni yoqtirasiz. Bugunoq birinchi kichik loyihangizni boshlang va GitHub'ga joylang." }
};

function initQuiz() {
  const body = document.getElementById("qBody");
  const count = document.getElementById("qCount");
  const bar = document.getElementById("qBar");
  let step = 0;
  let score = { a: 0, s: 0, j: 0 };

  function swap(render) {
    if (reduceMotion) { render(); return; }
    body.classList.add("out");
    setTimeout(() => {
      body.classList.remove("out");
      render();
      // Kirish animatsiyasini qayta ishga tushirish
      body.style.animation = "none";
      void body.offsetWidth;
      body.style.animation = "";
    }, 250);
  }

  // Javoblar tartibi teng ehtimol bilan aralashtiriladi
  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const r = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[r]] = [copy[r], copy[i]];
    }
    return copy;
  }

  function renderQuestion() {
    const item = questions[step];
    count.textContent = `${step + 1} / ${questions.length}`;
    bar.style.width = (step / questions.length) * 100 + "%";
    body.innerHTML = `<h3>${item.q}</h3><div class="answers">${shuffle(item.a).map(([text, key]) =>
      `<button class="answer" type="button" data-key="${key}">${text}</button>`).join("")}</div>`;
    body.querySelectorAll(".answer").forEach(b => b.addEventListener("click", () => {
      if (body.querySelector(".picked")) return;
      b.classList.add("picked");
      score[b.dataset.key]++;
      step++;
      setTimeout(() => swap(step < questions.length ? renderQuestion : renderResult), 280);
    }));
  }

  function renderResult() {
    count.textContent = "Natija";
    bar.style.width = "100%";
    const max = Math.max(...Object.values(score));
    const winners = Object.keys(score).filter(key => score[key] === max);
    // Ballar teng chiqsa, bitta yo'l tanlab qo'yilmaydi
    const r = winners.length === 1 ? results[winners[0]] : {
      emoji: winners.map(key => results[key].emoji).join(" "),
      title: "Sizda qiziqishlar teng!",
      text: `${winners.map(key => results[key].title).join(" va ")} — ikkalasi ham sizga yaqin. Har birini bir oydan sinab ko'ring.`
    };
    if (winners.length === 3) r.text = "Uchala yo'l ham sizga birdek qiziq. Avval umumiy poydevorni — kompyuter va ingliz tilini mustahkamlang.";
    const rows = [["a", "🛡️ Ichki ishlar", "var(--a)"], ["s", "🌍 Xalqaro", "var(--s)"], ["j", "💻 Dasturchi", "var(--j)"]];
    body.innerHTML = `
      <div class="result">
        <div class="r-emoji">${r.emoji}</div>
        <h3>${r.title}</h3>
        <p>${r.text}</p>
        <div class="r-bars">${rows.map(([key, name, color]) => {
          const pct = Math.round(score[key] / questions.length * 100);
          return `<div class="r-bar"><b>${name}</b><div><span style="background:${color}" data-w="${pct}%"></span></div><small>${pct}%</small></div>`;
        }).join("")}</div>
        <button class="btn btn-primary" type="button" id="qRestart">↻ Qaytadan</button>
      </div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      body.querySelectorAll(".r-bar span").forEach(s => s.style.width = s.dataset.w);
    }));
    document.getElementById("qRestart").addEventListener("click", () => {
      step = 0;
      score = { a: 0, s: 0, j: 0 };
      swap(renderQuestion);
    });
  }

  renderQuestion();
}

// Shaxsiy yo'l xaritalari — matnni shu yerdan o'zgartiring
const plans = {
  a: {
    goal: "🛡️ Alining orzusi: ichki ishlarga yordam berish",
    steps: [
      ["Poydevor", ["Kompyuter va tarmoq asoslari", "Linux bilan tanishish", "Sport va kun tartibi"]],
      ["Amaliyot", ["Kiberxavfsizlik asoslari", "Python'da kichik dasturlar", "Ruxsat berilgan o'quv platformalarida mashq (CTF)"]],
      ["Tayyorgarlik", ["Huquq asoslari va raqamli kriminalistika", "Rus va ingliz tillari", "Ichki ishlarga qabul talablarini rasmiy manbalardan o'rganish"]],
      ["Orzuga qadam", ["Kerakli ta'lim va malakani davom ettirish", "Hujjat topshirish va tanlovdan o'tish", "IT bilimini odamlar xavfsizligiga xizmat qildirish"]]
    ]
  },
  s: {
    goal: "🌍 Salohiddinning orzusi: Londonda yashash",
    steps: [
      ["Poydevor", ["Ingliz tili: har kuni kamida 30 daqiqa", "Bitta IT yo'nalishini tanlash", "Kompyuterda ishonchli ishlash"]],
      ["Amaliyot", ["IELTS'ga tayyorgarlik", "Inglizcha portfolio va GitHub", "Kichik real loyihalar"]],
      ["Tajriba", ["Xalqaro sertifikat olish", "Ish tajribasi: amaliyot yoki masofaviy ish", "Soha mutaxassislari bilan networking"]],
      ["Orzuga qadam", ["Universitet yoki ish beruvchi topish", "Viza shartlarini rasmiy gov.uk saytidan tekshirish", "Mablag' rejasini tuzish"]]
    ]
  },
  j: {
    goal: "💻 Jahongirning orzusi: kompyuter dasturchisi bo'lish",
    steps: [
      ["Poydevor", ["HTML, CSS va JavaScript asoslari", "Git va GitHub", "Har kuni kod yozish odati"]],
      ["Amaliyot", ["Portfolio sayt va kalkulyator kabi loyihalar", "Algoritmlar va masala yechish", "Ma'lumotlar bazasi (SQL)"]],
      ["Tajriba", ["Bitta framework'ni chuqur o'rganish", "Jamoaviy loyiha va hakatonlar", "Texnik inglizcha matnlarni o'qish"]],
      ["Orzuga qadam", ["Rezyume va kuchli portfolio", "Amaliyot yoki junior lavozimi", "O'rganishni to'xtatmaslik"]]
    ]
  }
};

// Reja chizig'i skroll bilan to'lib boradi
function initPlans() {
  const tl = document.getElementById("timeline");
  const goal = document.getElementById("planGoal");
  const tabs = document.querySelectorAll(".tab");

  function fill() {
    const rect = tl.getBoundingClientRect();
    const p = (innerHeight * 0.65 - rect.top) / rect.height;
    tl.style.setProperty("--fill", Math.max(0, Math.min(p, 1)) * 100 + "%");
  }

  function show(key) {
    const plan = plans[key];
    goal.textContent = plan.goal;
    tabs.forEach(t => t.setAttribute("aria-pressed", t.dataset.plan === key));
    tl.dataset.plan = key;
    tl.innerHTML = plan.steps.map(([title, items], i) => `
      <li style="--d: ${i * 0.1}s">
        <div class="tl-dot">${i + 1}</div>
        <div class="tl-card">
          <h3>${i + 1}-bosqich · ${title}</h3>
          <ul>${items.map(text => `<li>${text}</li>`).join("")}</ul>
        </div>
      </li>`).join("");
    fill();
  }

  tabs.forEach(t => t.addEventListener("click", () => show(t.dataset.plan)));
  // Profil kartasidagi tugma kerakli rejani ochadi
  document.querySelectorAll(".member [data-plan]").forEach(a => a.addEventListener("click", () => show(a.dataset.plan)));
  addEventListener("scroll", fill, { passive: true });
  show("a");
}

function initGallery() {
  const box = document.getElementById("lightbox");
  const img = document.getElementById("lbImg");
  const cap = document.getElementById("lbCap");
  const closeBtn = box.querySelector(".lb-close");
  const items = [...document.querySelectorAll(".photo")];
  let current = 0, opener = null;

  function show(i) {
    current = (i + items.length) % items.length;
    img.src = items[current].dataset.src;
    img.alt = cap.textContent = items[current].querySelector("img").alt;
  }
  function open(i) {
    opener = items[i];
    show(i);
    box.hidden = false;
    document.body.classList.add("locked");
    closeBtn.focus();
  }
  function close() {
    if (box.hidden) return;
    box.hidden = true;
    document.body.classList.remove("locked");
    opener.focus({ preventScroll: true });
  }

  items.forEach((item, i) => item.addEventListener("click", () => open(i)));
  box.addEventListener("click", e => {
    if (e.target.closest(".lb-prev")) show(current - 1);
    else if (e.target.closest(".lb-next")) show(current + 1);
    else if (e.target !== img) close();
  });
  addEventListener("keydown", e => {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "Tab") {
      // Fokus oyna ichida qoladi
      const buttons = [...box.querySelectorAll("button")];
      const next = (buttons.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
      e.preventDefault();
      buttons[next].focus();
    }
  });
}

// Skroll progress va menyudagi faol bo'lim
function initScroll() {
  const progress = document.getElementById("progress");
  const links = document.querySelectorAll(".nav-links a");
  const sections = [...links].map(link => document.querySelector(link.getAttribute("href")));
  function update() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    const y = scrollY + 120;
    sections.forEach((section, i) => {
      const active = section.offsetTop <= y && section.offsetTop + section.offsetHeight > y;
      links[i].classList.toggle("active", active);
    });
  }
  addEventListener("scroll", update, { passive: true });
  update();
}
