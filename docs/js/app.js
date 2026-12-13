/*
 * Uygulamanın ana dosyası: yönlendirme (router) ve ekranlar.
 *
 * Adresler (hash tabanlı, GitHub Pages'te sunucu ayarı gerektirmez):
 *   #/                 giriş ekranı ya da ana sayfa
 *   #/ders/<id>        ders
 *   #/gorev/<bolumId>  bölüm görevi
 *   #/editor           serbest editör
 */

const app = document.getElementById("app");

/* ─────────────────────────── Yardımcılar ─────────────────────────── */

function h(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

// Ders metinleri için çok küçük bir biçimlendirici: `kod`, **kalın**, paragraflar ve • ile başlayan listeler.
function md(text) {
  const inline = (s) =>
    escapeHtml(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  return text
    .split(/\n\n+/)
    .map((block) => {
      const lines = block.split("\n");
      if (lines.every((l) => l.startsWith("• "))) {
        return `<ul>${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`;
      }
      return `<p>${lines.map(inline).join("<br>")}</p>`;
    })
    .join("");
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function findLesson(id) {
  return LESSON_INDEX.find((x) => x.lesson.id === id) || null;
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

const ERROR_HINTS = {
  SyntaxError: "Yazım hatası: eksik parantez, tırnak ya da iki nokta (:) olabilir.",
  IndentationError: "Girinti hatası: blok içindeki satırlar aynı hizada (4 boşluk) olmalı.",
  NameError: "Tanımlanmamış bir isim kullandın. Yazımı ve büyük-küçük harfi kontrol et.",
  TypeError: "Uyumsuz türler bir arada kullanıldı (örneğin metin + sayı).",
  ValueError: "Tür doğru ama değer uygun değil (örneğin int(\"abc\")).",
  IndexError: "Listede olmayan bir sıraya (index) ulaşmaya çalıştın.",
  KeyError: "Sözlükte olmayan bir anahtar istendi.",
  ZeroDivisionError: "Bir sayı sıfıra bölündü.",
  AttributeError: "Bu değerin öyle bir niteliği ya da metodu yok.",
};

const ICON = {
  flame: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1c.6 2.6 3.5 4 3.5 7.4A3.6 3.6 0 0 1 8 12a3.6 3.6 0 0 1-3.5-3.6c0-1.5.8-2.4 1.6-3.2.1 1 .6 1.7 1.3 2C7.6 5.2 7.2 3 8 1Z" fill="currentColor"/><path d="M3 11.5A5 5 0 0 0 8 15a5 5 0 0 0 5-3.5" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>`,
  bolt: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 1 3 9h4.2L6.5 15 13 7H8.8L9.5 1Z" fill="currentColor"/></svg>`,
  check: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.2 3L13 4.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="square"/></svg>`,
  lock: `<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`,
  play: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11L13 8 4 2.5Z" fill="currentColor"/></svg>`,
  arrow: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>`,
  back: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H3M7 4 3 8l4 4" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>`,
  flag: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 15V1.5M3.5 2h9l-2 3 2 3h-9" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>`,
};

/* ─────────────────────────── Tema ─────────────────────────── */

const THEME_KEY = "pathfinder_theme";

function currentTheme() {
  return document.documentElement.dataset.theme || "dark";
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}
}

/* ─────────────────────────── Ortak parçalar ─────────────────────────── */

function brand() {
  return `<a class="brand" href="#/"><span class="brand-mark">py</span><span class="brand-name">Python Pathfinder</span></a>`;
}

function topbar() {
  const p = Store.current();
  const streak = Store.liveStreak();
  const bar = h(`
    <header class="topbar">
      <div class="topbar-inner">
        ${brand()}
        <nav class="topbar-nav">
          <a href="#/" class="nav-link ${location.hash === "" || location.hash === "#/" ? "is-active" : ""}">Yol haritası</a>
          <a href="#/editor" class="nav-link ${location.hash === "#/editor" ? "is-active" : ""}">Editör</a>
        </nav>
        <div class="topbar-stats">
          <span class="chip chip-streak ${streak ? "is-on" : ""}" title="Günlük seri">${ICON.flame}<b>${streak}</b><span class="chip-label">gün</span></span>
          <span class="chip chip-xp" title="Toplam XP">${ICON.bolt}<b data-xp>${p.xp}</b><span class="chip-label">XP</span></span>
          <div class="menu">
            <button class="avatar" style="--c:${p.color}" aria-haspopup="true" aria-expanded="false">${escapeHtml(p.name.charAt(0).toUpperCase())}</button>
            <div class="menu-panel" role="menu">
              <div class="menu-head"><b>${escapeHtml(p.name)}</b><span>${Store.rank().title} · Seviye ${Store.rank().level}</span></div>
              <button role="menuitem" data-act="theme">${currentTheme() === "dark" ? "Açık tema" : "Koyu tema"}</button>
              <button role="menuitem" data-act="switch">Profil değiştir</button>
              <button role="menuitem" data-act="reset">İlerlemeyi sıfırla</button>
              <button role="menuitem" data-act="delete" class="danger">Profili sil</button>
            </div>
          </div>
        </div>
      </div>
    </header>`);

  const btn = bar.querySelector(".avatar");
  const panel = bar.querySelector(".menu-panel");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = panel.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", open);
  });
  panel.addEventListener("click", (e) => {
    const act = e.target.dataset.act;
    if (act === "theme") {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
      render();
    } else if (act === "switch") {
      Store.signOut();
      go("#/");
    } else if (act === "reset") {
      if (confirm("Tüm ilerlemen, XP'n ve kayıtlı kodların silinecek. Emin misin?")) {
        Store.resetProgress();
        go("#/");
      }
    } else if (act === "delete") {
      if (confirm(`"${p.name}" profili tamamen silinecek. Emin misin?`)) {
        Store.deleteProfile(p.id);
        go("#/");
      }
    }
  });
  return bar;
}

// XP kazanıldığında ekranın ortasında kısa bir kutlama gösterir.
function celebrate(amount, subtitle = "") {
  const pieces = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2;
    const dist = 70 + Math.random() * 60;
    return `<i style="--x:${Math.cos(angle) * dist}px;--y:${Math.sin(angle) * dist}px;--d:${Math.random() * 120}ms"></i>`;
  }).join("");
  const el = h(`
    <div class="celebrate" role="status">
      <div class="celebrate-burst">${pieces}</div>
      <div class="celebrate-amount">+${amount} XP</div>
      ${subtitle ? `<div class="celebrate-sub">${escapeHtml(subtitle)}</div>` : ""}
    </div>`);
  document.querySelectorAll(".celebrate").forEach((old) => old.remove()); // üst üste binmesin
  document.body.appendChild(el);
  setTimeout(() => el.classList.add("is-leaving"), 1400);
  setTimeout(() => el.remove(), 1900);

  const streakChip = document.querySelector(".chip-streak");
  if (streakChip) {
    const n = Store.liveStreak();
    streakChip.querySelector("b").textContent = n;
    streakChip.classList.toggle("is-on", n > 0);
  }
  const xpEl = document.querySelector("[data-xp]");
  if (xpEl) {
    xpEl.textContent = Store.current().xp;
    xpEl.parentElement.classList.remove("bump");
    void xpEl.offsetWidth;
    xpEl.parentElement.classList.add("bump");
  }
}

function rankChangeText(before) {
  const after = Store.rank();
  return after.level > before.level ? `Yeni unvan: ${after.title}` : "";
}

/* Python durum göstergesi (yükleniyor / hazır / hata) */
const screenCleanups = [];

function pythonStatus() {
  const el = h(`<span class="py-status"></span>`);
  const off = runner.onState((s) => {
    el.dataset.state = s;
    el.textContent = { idle: "", loading: "Python hazırlanıyor…", ready: "Python hazır", error: "Python yüklenemedi" }[s];
  });
  screenCleanups.push(off); // ekran değişince dinlemeyi bırakmak için
  return el;
}

function renderResult(box, res, { showTest = false } = {}) {
  box.innerHTML = "";
  box.hidden = false;
  const out = res.output || "";
  if (out) box.appendChild(h(`<pre class="out-text">${escapeHtml(out.replace(/\n$/, ""))}</pre>`));
  if (res.error) {
    const where = res.error.line ? ` <span class="out-line">satır ${res.error.line}</span>` : "";
    const hint = ERROR_HINTS[res.error.type];
    box.appendChild(
      h(`<div class="out-error"><b>${escapeHtml(res.error.type)}</b>${where}<div>${escapeHtml(res.error.message)}</div>${hint ? `<small>${hint}</small>` : ""}</div>`)
    );
  }
  if (!out && !res.error) box.appendChild(h(`<div class="out-empty">Kod çalıştı, ekrana bir şey yazdırılmadı.</div>`));
  if (showTest && res.test) {
    box.appendChild(
      res.test.ok
        ? h(`<div class="out-test is-ok">${ICON.check}<span>Tüm testler geçti.</span></div>`)
        : h(`<div class="out-test is-fail"><b>Henüz olmadı.</b><pre>${escapeHtml(res.test.message)}</pre></div>`)
    );
  }
}

// Ders içindeki küçük, çalıştırılabilir örnek.
function snippet(code) {
  const el = h(`
    <div class="snippet">
      <div class="snippet-editor"></div>
      <div class="snippet-bar">
        <button class="btn btn-run btn-sm">${ICON.play}Çalıştır</button>
        <button class="btn btn-ghost btn-sm" data-reset hidden>Sıfırla</button>
      </div>
      <div class="output" hidden></div>
    </div>`);
  const out = el.querySelector(".output");
  const runBtn = el.querySelector(".btn-run");
  const resetBtn = el.querySelector("[data-reset]");
  const run = async () => {
    runBtn.disabled = true;
    runBtn.classList.add("is-busy");
    try {
      renderResult(out, await runner.run(editor.getValue()));
    } catch {
      renderResult(out, { output: "", error: { type: "Bağlantı", message: "Python yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile." } });
    }
    runBtn.disabled = false;
    runBtn.classList.remove("is-busy");
  };
  const editor = createEditor(el.querySelector(".snippet-editor"), {
    value: code,
    minLines: 1,
    onRun: run,
    onChange: (v) => (resetBtn.hidden = v === code),
  });
  runBtn.addEventListener("click", run);
  resetBtn.addEventListener("click", () => {
    editor.setValue(code);
    out.hidden = true;
  });
  return el;
}

/*
 * Alıştırma ve bölüm görevi için ortak çalışma alanı.
 * kind: "lesson" | "challenge", id: ders ya da bölüm id'si, task: { prompt, starter, hint, solution, tests }
 */
function workspace({ kind, id, task, done, onPass }) {
  const rec = kind === "lesson" ? Store.lesson(id) : Store.challenge(id);
  let fails = 0;
  const el = h(`
    <div class="workspace">
      <div class="workspace-prompt">${md(task.prompt)}</div>
      <div class="workspace-editor"></div>
      <div class="workspace-bar">
        <button class="btn btn-ghost" data-run>${ICON.play}Çalıştır</button>
        <button class="btn btn-primary" data-check>Kontrol et</button>
        <span class="bar-spacer"></span>
        <button class="btn btn-link" data-hint>İpucu</button>
        <button class="btn btn-link" data-solution ${rec.solutionShown || done ? "" : "hidden"}>Çözümü göster</button>
        <button class="btn btn-link" data-restart>Baştan başla</button>
      </div>
      <div class="hint" hidden>${md(task.hint)}</div>
      <div class="output" hidden></div>
    </div>`);

  const out = el.querySelector(".output");
  const hint = el.querySelector(".hint");
  const solBtn = el.querySelector("[data-solution]");
  const checkBtn = el.querySelector("[data-check]");
  const runBtn = el.querySelector("[data-run]");

  const editor = createEditor(el.querySelector(".workspace-editor"), {
    value: rec.code ?? task.starter,
    minLines: 8,
    onChange: (v) => Store.saveCode(kind, id, v),
    onRun: () => check(),
  });

  async function exec(withTests) {
    const btn = withTests ? checkBtn : runBtn;
    checkBtn.disabled = runBtn.disabled = true;
    btn.classList.add("is-busy");
    let res;
    try {
      res = await runner.run(editor.getValue(), withTests ? task.tests : "");
    } catch {
      res = { output: "", error: { type: "Bağlantı", message: "Python yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile." } };
    }
    checkBtn.disabled = runBtn.disabled = false;
    btn.classList.remove("is-busy");
    renderResult(out, res, { showTest: withTests });
    return res;
  }

  async function check() {
    const res = await exec(true);
    if (res.test?.ok) {
      onPass();
    } else {
      fails += 1;
      if (fails >= 2) solBtn.hidden = false;
    }
  }

  runBtn.addEventListener("click", () => exec(false));
  checkBtn.addEventListener("click", check);
  el.querySelector("[data-hint]").addEventListener("click", () => (hint.hidden = !hint.hidden));
  el.querySelector("[data-restart]").addEventListener("click", () => {
    if (editor.getValue() === task.starter || confirm("Yazdığın kod silinip başlangıç koduna dönülecek. Devam edilsin mi?")) {
      editor.setValue(task.starter);
      out.hidden = true;
    }
  });
  solBtn.addEventListener("click", () => {
    const already = Store.isLessonDone(id) || Store.isChallengeDone(id) || rec.solutionShown;
    if (already || confirm("Çözümü görürsen bu adımdan alacağın XP yarıya iner. Göstereyim mi?")) {
      Store.markSolutionShown(kind, id);
      editor.setValue(task.solution);
      out.hidden = true;
    }
  });

  return el;
}

/* ─────────────────────────── Giriş ekranı ─────────────────────────── */

const DEMO_CODE = `def selamla(ad):
    return f"Merhaba {ad}!"

for ad in ["Ece", "Can"]:
    print(selamla(ad))`;

function renderLanding() {
  const profiles = Store.profiles();
  const totalMin = LESSON_INDEX.reduce((s, x) => s + x.lesson.minutes, 0);

  const page = h(`
    <div class="landing">
      <header class="topbar topbar-plain">
        <div class="topbar-inner">
          ${brand()}
          <button class="btn btn-ghost btn-sm" data-theme-toggle>${currentTheme() === "dark" ? "Açık tema" : "Koyu tema"}</button>
        </div>
      </header>

      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">Sıfırdan Python · ${LESSON_INDEX.length} ders · ${COURSE.length} bölüm görevi</p>
          <h1><span class="nowrap">Python'u adım adım,</span><br><span class="hl">yazarak</span> öğren.</h1>
          <p class="lead">Kısa dersler, tarayıcında çalışan gerçek Python ve her adımda küçük bir ödül. Kurulum yok, hesap yok.</p>

          <div class="signin">
            ${
              profiles.length
                ? `<div class="signin-profiles">
                    <span class="signin-label">Devam et</span>
                    ${profiles
                      .map((p) => {
                        const t = Store.totals(p);
                        return `<button class="profile-tile" data-id="${p.id}">
                          <span class="avatar" style="--c:${p.color}">${escapeHtml(p.name.charAt(0).toUpperCase())}</span>
                          <span class="profile-tile-text"><b>${escapeHtml(p.name)}</b><small>%${t.pct} tamamlandı · ${p.xp} XP</small></span>
                          ${ICON.arrow}
                        </button>`;
                      })
                      .join("")}
                  </div>`
                : ""
            }
            <form class="signin-form" ${profiles.length ? "hidden" : ""}>
              <label class="signin-label" for="name">Adın</label>
              <div class="signin-row">
                <input id="name" name="name" maxlength="24" autocomplete="given-name" placeholder="Örneğin Ece" required>
                <button class="btn btn-primary" type="submit">Başla ${ICON.arrow}</button>
              </div>
              <div class="swatches" role="radiogroup" aria-label="Profil rengi">
                ${PROFILE_COLORS.map((c, i) => `<button type="button" class="swatch ${i === 0 ? "is-on" : ""}" style="--c:${c}" data-color="${c}" role="radio" aria-checked="${i === 0}" aria-label="Renk ${i + 1}"></button>`).join("")}
              </div>
              <p class="signin-note">İlerlemen bu tarayıcıda saklanır.</p>
            </form>
            ${profiles.length ? `<button class="btn btn-link" data-new>+ Yeni profil oluştur</button>` : ""}
          </div>
        </div>

        <div class="hero-demo" aria-hidden="true">
          <div class="demo-window">
            <div class="demo-head"><span>selam.py</span><span class="demo-run">${ICON.play}Çalıştır</span></div>
            <pre class="demo-code"><code></code></pre>
            <div class="demo-out"><span class="demo-out-label">Çıktı</span><pre></pre></div>
          </div>
        </div>
      </section>

      <section class="how">
        <div class="how-item"><span class="how-n">01</span><h3>Oku ve çalıştır</h3><p>Her ders birkaç kısa adımdan oluşur. Örnekleri değiştirip hemen sonucunu görürsün.</p></div>
        <div class="how-item"><span class="how-n">02</span><h3>Kendin yaz</h3><p>Ders sonunda bir alıştırma var. Kodun otomatik testlerle kontrol edilir.</p></div>
        <div class="how-item"><span class="how-n">03</span><h3>İlerle</h3><p>XP topla, serini koru. Her bölüm bir görevle biter, görev bir sonraki bölümü açar.</p></div>
      </section>

      <section class="syllabus">
        <div class="section-head"><h2>Müfredat</h2><span>Toplam yaklaşık ${Math.round(totalMin / 60 * 10) / 10} saat</span></div>
        <ol class="syllabus-grid">
          ${COURSE.map(
            (u, i) => `<li class="syllabus-unit">
              <span class="unit-n">${pad(i + 1)}</span>
              <h3>${u.title}</h3>
              <ul>${u.lessons.map((l) => `<li>${l.title}</li>`).join("")}<li class="is-challenge">Görev: ${u.challenge.title}</li></ul>
            </li>`
          ).join("")}
        </ol>
      </section>

      <footer class="footer">
        <span>Python Pathfinder</span>
        <a href="https://github.com/furkaneneskum/python-pathfinder" target="_blank" rel="noopener">Kaynak kod</a>
      </footer>
    </div>`);

  // Profil seçimi
  page.querySelectorAll(".profile-tile").forEach((b) =>
    b.addEventListener("click", () => {
      Store.signIn(b.dataset.id);
      go("#/");
    })
  );
  const form = page.querySelector(".signin-form");
  page.querySelector("[data-new]")?.addEventListener("click", (e) => {
    form.hidden = false;
    e.target.hidden = true;
    form.querySelector("input").focus();
  });
  let color = PROFILE_COLORS[0];
  page.querySelectorAll(".swatch").forEach((s) =>
    s.addEventListener("click", () => {
      page.querySelectorAll(".swatch").forEach((x) => {
        x.classList.toggle("is-on", x === s);
        x.setAttribute("aria-checked", x === s);
      });
      color = s.dataset.color;
    })
  );
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!name) return;
    Store.createProfile(name, color);
    go("#/");
  });
  page.querySelector("[data-theme-toggle]").addEventListener("click", () => {
    setTheme(currentTheme() === "dark" ? "light" : "dark");
    render();
  });

  app.replaceChildren(page);
  playDemo(page.querySelector(".hero-demo"));
}

// Giriş ekranındaki kod penceresine kodu harf harf yazar, sonra çıktıyı gösterir.
function playDemo(root) {
  const code = root.querySelector(".demo-code code");
  const out = root.querySelector(".demo-out pre");
  const runChip = root.querySelector(".demo-run");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finalOut = "Merhaba Ece!\nMerhaba Can!";
  if (reduce) {
    code.innerHTML = highlightPython(DEMO_CODE);
    out.textContent = finalOut;
    root.classList.add("has-output");
    return;
  }
  let i = 0;
  const tick = () => {
    if (!root.isConnected) return;
    i += 1;
    code.innerHTML = highlightPython(DEMO_CODE.slice(0, i)) + '<span class="caret"></span>';
    if (i < DEMO_CODE.length) {
      setTimeout(tick, DEMO_CODE[i - 1] === "\n" ? 180 : 28 + Math.random() * 40);
    } else {
      setTimeout(() => {
        runChip.classList.add("is-pressed");
        out.textContent = finalOut;
        root.classList.add("has-output");
      }, 500);
    }
  };
  setTimeout(tick, 400);
}

/* ─────────────────────────── Ana sayfa ─────────────────────────── */

function greeting() {
  const hour = new Date().getHours();
  if (hour < 6) return "İyi geceler";
  if (hour < 12) return "Günaydın";
  if (hour < 18) return "İyi günler";
  return "İyi akşamlar";
}

function activityGrid(p) {
  // Son 15 haftayı (105 gün) pazartesiden başlayan sütunlar halinde çizer.
  const weeks = 15;
  const today = new Date();
  const dow = (today.getDay() + 6) % 7; // pazartesi = 0
  const start = new Date(today);
  start.setDate(today.getDate() - dow - (weeks - 1) * 7);
  let cells = "";
  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = todayKey(d);
    const n = p.activity[key] || 0;
    const lvl = d > today ? -1 : n === 0 ? 0 : n < 3 ? 1 : n < 7 ? 2 : 3;
    cells += `<span class="cell" data-l="${lvl}" title="${key}: ${n} etkinlik"></span>`;
  }
  return `<div class="activity" style="--weeks:${weeks}">${cells}</div>`;
}

function renderHome() {
  const p = Store.current();
  const next = Store.nextStep();
  const t = Store.totals();
  const rank = Store.rank();
  const streak = Store.liveStreak();

  let nextCard;
  if (!next) {
    nextCard = `<div class="next next-done">
      <span class="next-label">Tebrikler</span>
      <h2>Tüm yolu bitirdin.</h2>
      <p>Derslere istediğin zaman geri dönebilir, serbest editörde kendi kodlarını deneyebilirsin.</p>
      <a class="btn btn-primary" href="#/editor">Editörü aç ${ICON.arrow}</a>
    </div>`;
  } else if (next.kind === "lesson") {
    const started = Boolean(p.lessons[next.lesson.id]);
    nextCard = `<a class="next" href="#/ders/${next.lesson.id}">
      <span class="next-label">${started ? "Kaldığın yer" : t.lessonsDone === 0 ? "İlk ders" : "Sıradaki ders"} · ${pad(next.unitIndex + 1)} ${next.unit.title}</span>
      <h2>${next.lesson.title}</h2>
      <p>${next.lesson.summary} · ${next.lesson.minutes} dk</p>
      <span class="btn btn-primary">${started ? "Devam et" : "Başla"} ${ICON.arrow}</span>
    </a>`;
  } else {
    nextCard = `<a class="next next-challenge" href="#/gorev/${next.unit.id}">
      <span class="next-label">Bölüm görevi · ${pad(next.unitIndex + 1)} ${next.unit.title}</span>
      <h2>${next.unit.challenge.title}</h2>
      <p>Bölümde öğrendiklerini tek bir problemde birleştir. Çözünce sonraki bölüm açılır.</p>
      <span class="btn btn-primary">Göreve başla ${ICON.arrow}</span>
    </a>`;
  }

  const path = COURSE.map((unit, u) => {
    const doneCount = unit.lessons.filter((l) => Store.isLessonDone(l.id)).length;
    const unitDone = Store.isChallengeDone(unit.id);
    const rows = unit.lessons
      .map((lesson, l) => {
        const done = Store.isLessonDone(lesson.id);
        const open = Store.isLessonUnlocked(u, l);
        const current = next && next.kind === "lesson" && next.lesson.id === lesson.id;
        const state = done ? "done" : current ? "current" : open ? "open" : "locked";
        const mark = done ? ICON.check : open ? pad(l + 1) : ICON.lock;
        const tag = open ? "a" : "div";
        return `<${tag} class="step-row" data-state="${state}" ${open ? `href="#/ders/${lesson.id}"` : ""}>
          <span class="step-mark">${mark}</span>
          <span class="step-text"><b>${lesson.title}</b><small>${lesson.summary}</small></span>
          <span class="step-meta">${current ? "Sıradaki" : `${lesson.minutes} dk`}</span>
        </${tag}>`;
      })
      .join("");
    const chOpen = Store.isChallengeUnlocked(u);
    const chCurrent = next && next.kind === "challenge" && next.unit.id === unit.id;
    const chState = unitDone ? "done" : chCurrent ? "current" : chOpen ? "open" : "locked";
    const chTag = chOpen ? "a" : "div";
    return `<section class="unit" data-done="${unitDone}">
      <header class="unit-head">
        <span class="unit-n">${pad(u + 1)}</span>
        <div><h3>${unit.title}</h3><p>${unit.summary}</p></div>
        <span class="unit-count">${doneCount}/${unit.lessons.length}</span>
      </header>
      <div class="unit-steps">
        ${rows}
        <${chTag} class="step-row step-challenge" data-state="${chState}" ${chOpen ? `href="#/gorev/${unit.id}"` : ""}>
          <span class="step-mark">${unitDone ? ICON.check : chOpen ? ICON.flag : ICON.lock}</span>
          <span class="step-text"><b>${unit.challenge.title}</b><small>Bölüm görevi · +${XP.challenge} XP</small></span>
          <span class="step-meta">${chCurrent ? "Sıradaki" : ""}</span>
        </${chTag}>
      </div>
    </section>`;
  }).join("");

  const page = h(`
    <main class="home">
      <p class="hello">${greeting()}, <b>${escapeHtml(p.name)}</b>.</p>
      <div class="home-next">${nextCard}</div>

      <aside class="home-side">
        <div class="panel">
          <div class="rank">
            <span class="rank-level">${rank.level}</span>
            <div><b>${rank.title}</b><small>${rank.next ? `${rank.next.xp - p.xp} XP sonra: ${rank.next.title}` : "En yüksek unvan"}</small></div>
          </div>
          <div class="meter"><span style="width:${Math.round(rank.progress * 100)}%"></span></div>
        </div>

        <div class="panel stats">
          <div class="stat"><span class="stat-icon ${streak ? "is-hot" : ""}">${ICON.flame}</span><b>${streak}</b><small>günlük seri</small></div>
          <div class="stat"><span class="stat-icon">${ICON.bolt}</span><b>${p.xp}</b><small>toplam XP</small></div>
          <div class="stat"><b>${t.lessonsDone}<span>/${t.lessonsTotal}</span></b><small>ders</small></div>
          <div class="stat"><b>${t.challengesDone}<span>/${t.challengesTotal}</span></b><small>görev</small></div>
        </div>

        <div class="panel panel-activity">
          <div class="panel-title">Son 15 hafta</div>
          ${activityGrid(p)}
          <div class="activity-legend"><span>Az</span><i data-l="0"></i><i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><span>Çok</span></div>
        </div>
      </aside>

      <div class="home-path">
        <div class="section-head"><h2>Yol haritası</h2><span>%${t.pct} tamamlandı</span></div>
        <div class="path">${path}</div>
      </div>
    </main>`);

  app.replaceChildren(topbar(), page);
}

/* ─────────────────────────── Ders ekranı ─────────────────────────── */

function renderLesson(id) {
  const found = findLesson(id);
  if (!found) return go("#/");
  const { unit, unitIndex, lesson, lessonIndex } = found;
  if (!Store.isLessonUnlocked(unitIndex, lessonIndex)) return go("#/");

  runner.start().catch(() => {});

  const rec = Store.lesson(id);
  const stepsTotal = lesson.steps.length;
  // Bitmiş derste her şey açık; yeni derste adımlar tek tek açılır.
  let revealed = rec.done || rec.passed ? stepsTotal : Math.min(rec.revealed || 1, stepsTotal);

  const globalIndex = LESSON_INDEX.findIndex((x) => x.lesson.id === id);
  const nextEntry = LESSON_INDEX[globalIndex + 1];
  const isLastInUnit = lessonIndex === unit.lessons.length - 1;

  const page = h(`
    <main class="lesson">
      <div class="lesson-head">
        <a class="back" href="#/">${ICON.back}Yol haritası</a>
        <p class="crumb">${pad(unitIndex + 1)} ${unit.title} · Ders ${lessonIndex + 1}/${unit.lessons.length}</p>
        <h1>${lesson.title}</h1>
        <div class="progress" aria-hidden="true"></div>
      </div>
      <div class="lesson-steps"></div>
      <div class="lesson-continue"></div>
      <section class="block block-exercise" hidden>
        <div class="block-head"><span class="block-tag">Alıştırma</span><span class="block-meta"></span></div>
      </section>
      <section class="block block-quiz" hidden>
        <div class="block-head"><span class="block-tag">Kendini test et</span><span class="block-meta">İlk denemede doğru cevap +${XP.quiz} XP</span></div>
        <div class="quiz"></div>
      </section>
      <section class="finish" hidden></section>
    </main>`);

  const stepsEl = page.querySelector(".lesson-steps");
  const contEl = page.querySelector(".lesson-continue");
  const exEl = page.querySelector(".block-exercise");
  const quizBlock = page.querySelector(".block-quiz");
  const quizEl = page.querySelector(".quiz");
  const finishEl = page.querySelector(".finish");
  const progEl = page.querySelector(".progress");
  page.querySelector(".lesson-head").appendChild(pythonStatus());

  // İlerleme çubuğu: adımlar + alıştırma + test
  function drawProgress() {
    const segs = [];
    for (let i = 0; i < stepsTotal; i++) segs.push(i < revealed);
    segs.push(Store.lesson(id).passed);
    segs.push(lesson.quiz.every((_, i) => Store.lesson(id).quiz[i] === "right"));
    progEl.innerHTML = segs.map((on) => `<span class="${on ? "is-on" : ""}"></span>`).join("");
  }

  function addStep(i, animate) {
    const step = lesson.steps[i];
    const el = h(`<section class="step ${animate ? "is-new" : ""}"><span class="step-n">${pad(i + 1)}</span><div class="step-body">${md(step.text)}</div></section>`);
    if (step.code) el.querySelector(".step-body").appendChild(snippet(step.code));
    stepsEl.appendChild(el);
    return el;
  }

  function drawContinue() {
    contEl.innerHTML = "";
    if (revealed < stepsTotal) {
      const b = h(`<button class="btn btn-primary btn-wide">Devam ${ICON.arrow}</button>`);
      b.addEventListener("click", () => {
        revealed += 1;
        Store.lesson(id).revealed = revealed;
        Store.commit();
        const el = addStep(revealed - 1, true);
        drawContinue();
        drawProgress();
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      contEl.appendChild(b);
    } else if (exEl.hidden) {
      exEl.hidden = false;
      drawExercise();
    }
  }

  let exerciseDrawn = false;
  function drawExercise() {
    if (exerciseDrawn) return;
    exerciseDrawn = true;
    exEl.querySelector(".block-meta").textContent = Store.lesson(id).passed ? "Çözüldü" : "";
    exEl.appendChild(
      workspace({
        kind: "lesson",
        id,
        task: lesson.exercise,
        done: Store.lesson(id).passed,
        onPass: () => {
          const first = !Store.lesson(id).passed;
          Store.markExercisePassed(id);
          exEl.querySelector(".block-meta").textContent = "Çözüldü";
          drawProgress();
          if (first) {
            quizBlock.hidden = false;
            drawQuiz();
            setTimeout(() => quizBlock.scrollIntoView({ behavior: "smooth", block: "start" }), 600);
          }
        },
      })
    );
    if (Store.lesson(id).passed) {
      quizBlock.hidden = false;
      drawQuiz();
    }
  }

  function drawQuiz() {
    quizEl.innerHTML = "";
    lesson.quiz.forEach((q, qi) => {
      const state = Store.lesson(id).quiz[qi];
      const el = h(`
        <div class="question" data-state="${state || ""}">
          <p class="question-q"><span>${qi + 1}.</span>${escapeHtml(q.q)}</p>
          <div class="options">
            ${q.options.map((o, oi) => `<button class="option" data-i="${oi}">${escapeHtml(o)}</button>`).join("")}
          </div>
          <p class="why" ${state === "right" ? "" : "hidden"}>${escapeHtml(q.why)}</p>
        </div>`);
      const opts = el.querySelectorAll(".option");
      if (state === "right") {
        opts[q.answer].classList.add("is-right");
        opts.forEach((o) => (o.disabled = true));
      }
      opts.forEach((o) =>
        o.addEventListener("click", () => {
          const pick = Number(o.dataset.i);
          const ok = pick === q.answer;
          const gained = Store.answerQuiz(id, qi, ok);
          o.classList.add(ok ? "is-right" : "is-wrong");
          el.dataset.state = ok ? "right" : "wrong";
          if (ok) {
            opts.forEach((x) => (x.disabled = true));
            el.querySelector(".why").hidden = false;
            if (gained) celebrate(gained);
          } else {
            o.disabled = true;
            el.querySelector(".why").hidden = true;
          }
          drawProgress();
          drawFinish();
        })
      );
      quizEl.appendChild(el);
    });
    drawFinish();
  }

  function drawFinish() {
    const r = Store.lesson(id);
    const ready = r.passed && lesson.quiz.every((_, i) => r.quiz[i] === "right");
    finishEl.hidden = !ready;
    if (!ready) return;

    const nextHref = isLastInUnit ? `#/gorev/${unit.id}` : nextEntry ? `#/ders/${nextEntry.lesson.id}` : "#/";
    const nextLabel = isLastInUnit ? `Bölüm görevi: ${unit.challenge.title}` : nextEntry ? `Sonraki ders: ${nextEntry.lesson.title}` : "Yol haritasına dön";

    if (r.done) {
      finishEl.innerHTML = `<div class="finish-done">${ICON.check}<div><b>Ders tamamlandı</b><small>${lesson.title}</small></div></div>
        <a class="btn btn-primary" href="${nextHref}">${nextLabel} ${ICON.arrow}</a>`;
      return;
    }
    finishEl.innerHTML = `<button class="btn btn-primary btn-wide">Dersi tamamla · +${r.solutionShown ? XP.lesson / 2 : XP.lesson} XP</button>`;
    finishEl.querySelector("button").addEventListener("click", () => {
      const before = Store.rank();
      const gained = Store.completeLesson(id);
      celebrate(gained, rankChangeText(before));
      drawFinish();
    });
  }

  for (let i = 0; i < revealed; i++) addStep(i, false);
  drawContinue();
  drawProgress();

  app.replaceChildren(topbar(), page);
  window.scrollTo(0, 0);
}

/* ─────────────────────────── Bölüm görevi ─────────────────────────── */

function renderChallenge(unitId) {
  const unitIndex = COURSE.findIndex((u) => u.id === unitId);
  if (unitIndex < 0 || !Store.isChallengeUnlocked(unitIndex)) return go("#/");
  const unit = COURSE[unitIndex];
  const nextUnit = COURSE[unitIndex + 1];

  runner.start().catch(() => {});

  const page = h(`
    <main class="lesson challenge">
      <div class="lesson-head">
        <a class="back" href="#/">${ICON.back}Yol haritası</a>
        <p class="crumb">${pad(unitIndex + 1)} ${unit.title} · Bölüm görevi</p>
        <h1>${unit.challenge.title}</h1>
      </div>
      <section class="block block-exercise">
        <div class="block-head"><span class="block-tag tag-challenge">Görev</span><span class="block-meta">+${XP.challenge} XP</span></div>
      </section>
      <section class="finish" hidden></section>
    </main>`);
  page.querySelector(".lesson-head").appendChild(pythonStatus());

  const finishEl = page.querySelector(".finish");
  function drawFinish() {
    if (!Store.isChallengeDone(unit.id)) return;
    finishEl.hidden = false;
    const href = nextUnit ? `#/ders/${nextUnit.lessons[0].id}` : "#/";
    const label = nextUnit ? `Yeni bölüm: ${nextUnit.title}` : "Yol haritasına dön";
    finishEl.innerHTML = `<div class="finish-done">${ICON.check}<div><b>Bölüm tamamlandı</b><small>${unit.title}</small></div></div>
      <a class="btn btn-primary" href="${href}">${label} ${ICON.arrow}</a>`;
  }

  page.querySelector(".block-exercise").appendChild(
    workspace({
      kind: "challenge",
      id: unit.id,
      task: unit.challenge,
      done: Store.isChallengeDone(unit.id),
      onPass: () => {
        if (!Store.isChallengeDone(unit.id)) {
          const before = Store.rank();
          const gained = Store.completeChallenge(unit.id);
          celebrate(gained, rankChangeText(before) || `${unit.title} tamamlandı`);
          drawFinish();
          setTimeout(() => finishEl.scrollIntoView({ behavior: "smooth", block: "center" }), 400);
        }
      },
    })
  );
  drawFinish();

  app.replaceChildren(topbar(), page);
  window.scrollTo(0, 0);
}

/* ─────────────────────────── Serbest editör ─────────────────────────── */

const PLAYGROUND_KEY = "pathfinder_playground";
const PLAYGROUND_DEFAULT = `# Burası senin alanın. İstediğini yaz ve çalıştır (Ctrl + Enter).

sayilar = [3, 1, 4, 1, 5, 9, 2, 6]
print("Sıralı:", sorted(sayilar))
print("Toplam:", sum(sayilar))
`;

function renderPlayground() {
  runner.start().catch(() => {});
  let saved = null;
  try {
    saved = localStorage.getItem(PLAYGROUND_KEY);
  } catch {}

  const page = h(`
    <main class="playground">
      <div class="playground-head">
        <h1>Serbest editör</h1>
      </div>
      <div class="playground-grid">
        <div class="playground-editor"></div>
        <div class="playground-side">
          <div class="workspace-bar">
            <button class="btn btn-primary" data-run>${ICON.play}Çalıştır</button>
            <span class="kbd">Ctrl + Enter</span>
            <span class="bar-spacer"></span>
            <button class="btn btn-link" data-clear>Temizle</button>
          </div>
          <div class="output output-tall"><div class="out-empty">Çıktı burada görünecek.</div></div>
        </div>
      </div>
    </main>`);
  page.querySelector(".playground-head").appendChild(pythonStatus());

  const out = page.querySelector(".output");
  const runBtn = page.querySelector("[data-run]");
  const run = async () => {
    runBtn.disabled = true;
    runBtn.classList.add("is-busy");
    try {
      renderResult(out, await runner.run(editor.getValue()));
    } catch {
      renderResult(out, { output: "", error: { type: "Bağlantı", message: "Python yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile." } });
    }
    runBtn.disabled = false;
    runBtn.classList.remove("is-busy");
  };
  const editor = createEditor(page.querySelector(".playground-editor"), {
    value: saved ?? PLAYGROUND_DEFAULT,
    minLines: 18,
    onRun: run,
    onChange: (v) => {
      try {
        localStorage.setItem(PLAYGROUND_KEY, v);
      } catch {}
    },
  });
  runBtn.addEventListener("click", run);
  page.querySelector("[data-clear]").addEventListener("click", () => {
    out.innerHTML = `<div class="out-empty">Çıktı burada görünecek.</div>`;
  });

  app.replaceChildren(topbar(), page);
}

/* ─────────────────────────── Yönlendirme ─────────────────────────── */

function render() {
  while (screenCleanups.length) screenCleanups.pop()();
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);

  if (!Store.current()) {
    renderLanding();
    return;
  }
  if (parts[0] === "ders" && parts[1]) renderLesson(parts[1]);
  else if (parts[0] === "gorev" && parts[1]) renderChallenge(parts[1]);
  else if (parts[0] === "editor") renderPlayground();
  else {
    renderHome();
    // Ana sayfa açıkken Python'u arka planda hazırla; derse geçince beklemesin.
    setTimeout(() => runner.start().catch(() => {}), 1500);
  }
}

// Açık menü, dışarıya tıklanınca kapansın.
document.addEventListener("click", (e) => {
  if (!e.target.closest(".menu")) document.querySelectorAll(".menu-panel.is-open").forEach((m) => m.classList.remove("is-open"));
});

window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
});
render();
