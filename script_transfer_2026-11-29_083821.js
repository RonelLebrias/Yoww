const $ = (s) => document.querySelector(s);
const rand = (a) => a[Math.floor(Math.random() * a.length)];

/* ---------- storage (browser only, just for fun) ---------- */
function getUsers() { try { return JSON.parse(localStorage.getItem("ron_users") || "{}"); } catch { return {}; } }
function setUsers(u) { try { localStorage.setItem("ron_users", JSON.stringify(u)); } catch {} }
function getSession() { try { return localStorage.getItem("ron_session") || ""; } catch { return ""; } }
function setSession(n) { try { n ? localStorage.setItem("ron_session", n) : localStorage.removeItem("ron_session"); } catch {} }
let user = getSession();

/* ---------- sound ---------- */
let ac;
function audio() { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); return ac; }
function beep(freq, dur, type = "square", vol = 0.15) {
  try {
    const a = audio(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch {}
}
function noise(dur, vol = 0.3) {
  try {
    const a = audio(), n = a.sampleRate * dur, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), g = a.createGain();
    s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(a.destination); s.start();
  } catch {}
}

/* ---------- navigation ---------- */
const views = [...document.querySelectorAll(".view")];
let cleanup = [];
function go(id) {
  cleanup.forEach((f) => f()); cleanup = [];
  document.body.className = "";
  views.forEach((v) => v.classList.toggle("hidden", v.id !== "v-" + id));
  if (enter[id]) enter[id]();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-go]");
  if (t) go(t.dataset.go);
});

/* ---------- login / register ---------- */
let mode = "login";
document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
  mode = t.dataset.mode;
  document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x === t));
  $("#a-submit").textContent = mode === "login" ? "Login" : "Create account";
  $("#a-msg").textContent = "";
}));
$("#auth-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#a-name").value.trim(), pass = $("#a-pass").value, key = name.toLowerCase(), users = getUsers();
  if (mode === "register") {
    if (users[key]) { $("#a-msg").textContent = "That name is already taken 😅"; return; }
    users[key] = { name, pass }; setUsers(users);
  } else if (!users[key] || users[key].pass !== pass) {
    $("#a-msg").textContent = "Wrong name or password 🤨"; return;
  }
  user = users[key].name; setSession(user);
  $("#auth-form").reset(); $("#a-msg").textContent = "";
  go("menu");
});
$("#logout").addEventListener("click", () => { user = ""; setSession(""); go("auth"); });

/* ---------- dodge helper ---------- */
function makeDodge(btn, onDodge) {
  const f = (e) => {
    if (e) e.preventDefault();
    btn.style.position = "fixed"; btn.style.zIndex = "5";
    btn.style.left = Math.max(10, Math.random() * (innerWidth - btn.offsetWidth - 10)) + "px";
    btn.style.top = Math.max(60, Math.random() * (innerHeight - btn.offsetHeight - 10)) + "px";
    if (onDodge) onDodge();
  };
  btn.addEventListener("mouseover", f);
  btn.addEventListener("touchstart", f, { passive: false });
  btn.addEventListener("click", f);
}
function resetBtn(btn) { btn.removeAttribute("style"); }

/* ---------- are we friends ---------- */
let yesScale = 1;
makeDodge($("#f-no"), () => { yesScale = Math.min(yesScale + 0.12, 2); $("#f-yes").style.transform = `scale(${yesScale})`; });
$("#f-yes").addEventListener("click", () => {
  $("#f-q").classList.add("hidden"); $("#f-btns").classList.add("hidden"); $("#f-no").style.display = "none";
  const r = $("#f-res"); r.classList.remove("hidden");
  r.textContent = `I know you're gay, ${user}. Don't lie to me HAHAHA 🌈😂`;
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.2, "triangle"), i * 150));
});

/* ---------- views that need setup ---------- */
const enter = {
  menu() { $("#hello").textContent = `Hi, ${user}! 👋`; },

  friends() {
    yesScale = 1; resetBtn($("#f-no")); resetBtn($("#f-yes"));
    $("#f-no").style.display = "";
    $("#f-q").textContent = `${user}, are we friends?`;
    $("#f-q").classList.remove("hidden"); $("#f-btns").classList.remove("hidden"); $("#f-res").classList.add("hidden");
    cleanup.push(() => { resetBtn($("#f-no")); $("#f-no").style.display = ""; });
  },

  virus() {
    $("#vi-title").textContent = "⚠ VIRUS DETECTED ⚠";
    $("#vi-text").textContent = "3 viruses found. Deleting all your files in";
    $("#vi-count").style.display = "";
    document.body.classList.add("alarm");
    let n = 10, hi = false;
    $("#vi-count").textContent = n;
    const siren = setInterval(() => { hi = !hi; beep(hi ? 900 : 600, 0.25, "sawtooth", 0.12); }, 300);
    const timer = setInterval(() => {
      n--; $("#vi-count").textContent = n;
      if (n <= 0) {
        clearInterval(timer); clearInterval(siren);
        document.body.classList.remove("alarm");
        $("#vi-title").textContent = "JUST KIDDING 😂";
        $("#vi-text").textContent = `No virus, ${user}. You just got pranked by RonPrank!`;
        $("#vi-count").style.display = "none";
      }
    }, 1000);
    cleanup.push(() => { clearInterval(timer); clearInterval(siren); });
  },

  crack() {
    $("#c-text").textContent = "Tap the screen 😈";
    const area = $("#c-area"); area.innerHTML = '<svg></svg>';
    let taps = 0;
    area.onpointerdown = (e) => {
      const r = area.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, svg = area.querySelector("svg");
      for (let i = 0; i < 9; i++) {
        const ang = Math.random() * Math.PI * 2, len = 40 + Math.random() * 120;
        const mx = x + Math.cos(ang) * len * 0.5 + (Math.random() * 20 - 10), my = y + Math.sin(ang) * len * 0.5 + (Math.random() * 20 - 10);
        const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
        svg.insertAdjacentHTML("beforeend", `<polyline points="${x},${y} ${mx},${my} ${ex},${ey}" fill="none" stroke="#fff" stroke-width="1.5" opacity=".85"/>`);
      }
      noise(0.25, 0.4); beep(150, 0.1, "square", 0.2);
      area.classList.remove("shake"); void area.offsetWidth; area.classList.add("shake");
      taps++;
      if (taps === 3) $("#c-text").textContent = "Your screen is DEAD 💀";
      if (taps === 6) $("#c-text").textContent = "Relax, it's a prank 😂";
    };
    cleanup.push(() => { area.onpointerdown = null; });
  },

  hack() {
    const lines = [
      "> Connecting to " + user + "'s phone...", "> Access granted ✔", "> Reading messages...",
      "> Found 247 'hi crush' drafts 😳", "> Opening gallery...", "> Uploading 1,203 selfies...",
      "> Searching browser history...", "> ERROR: too embarrassing, can't display", "> Sending everything to the group chat...",
      "> 99%...", "> 99%...", "> 99%...", "", "JUST KIDDING 😂 Nothing was hacked.", "— RonPrank"
    ];
    const term = $("#h-term"); term.textContent = ""; let i = 0;
    const t = setInterval(() => {
      if (i >= lines.length) { clearInterval(t); return; }
      term.textContent += lines[i++] + "\n"; beep(1200, 0.03, "square", 0.05);
    }, 700);
    cleanup.push(() => clearInterval(t));
  },

  lie() {
    $("#l-q").textContent = "Press start and answer honestly."; $("#l-res").textContent = "";
    $("#l-btns").innerHTML = '<button class="btn main" id="l-start">Start</button>';
    $("#l-start").onclick = ask;
  },

  scare() {
    $("#s-title").textContent = "Don't press the button 🔇";
    $("#s-text").classList.remove("hidden");
    $("#s-btn").classList.remove("hidden");
  },
};

/* lie detector */
const lieQs = ["Do you have a crush right now?", "Did you stalk someone's profile today?", "Do you sing in the shower?", "Did you ever cry over a movie?", "Do you still text your ex?"];
function ask() {
  $("#l-q").textContent = rand(lieQs); $("#l-res").textContent = "";
  $("#l-btns").innerHTML = '<button class="btn main" id="l-y">Yes</button><button class="btn" id="l-n">No</button>';
  $("#l-y").onclick = $("#l-n").onclick = scan;
}
function scan() {
  $("#l-btns").innerHTML = ""; $("#l-res").textContent = "Scanning... 🔍";
  const b = setInterval(() => beep(400 + Math.random() * 400, 0.08, "sine", 0.1), 150);
  const t = setTimeout(() => {
    clearInterval(b); beep(200, 0.6, "sawtooth", 0.2);
    $("#l-res").innerHTML = "🚨 LIAR! 🚨";
    $("#l-btns").innerHTML = '<button class="btn main" id="l-again">Try again</button>';
    $("#l-again").onclick = ask;
  }, 2200);
  cleanup.push(() => { clearInterval(b); clearTimeout(t); });
}

/* scare */
$("#s-btn").addEventListener("click", () => {
  $("#s-btn").classList.add("hidden"); $("#s-text").classList.add("hidden");
  document.body.classList.add("scare");
  $("#s-title").innerHTML = '<div class="ghost-big">👻</div>';
  noise(1.2, 0.45); beep(80, 1, "sawtooth", 0.3);
  const t = setTimeout(() => {
    document.body.classList.remove("scare");
    $("#s-title").textContent = `Gotcha, ${user}! 😂`;
  }, 1500);
  cleanup.push(() => clearTimeout(t));
});

/* ---------- start ---------- */
go(user ? "menu" : "auth");
