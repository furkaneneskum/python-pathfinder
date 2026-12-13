/*
 * Profil ve ilerleme kaydı.
 * Sunucu yok; her şey tarayıcının localStorage alanında tutulur.
 * Aynı tarayıcıda birden çok profil olabilir (örneğin aynı bilgisayarı kullanan iki kardeş).
 */

const STORE_KEY = "pathfinder_v2";

const XP = {
  lesson: 50, // dersi bitirmek
  quiz: 10, // test sorusunu ilk denemede bilmek
  challenge: 100, // bölüm görevini çözmek
};

const RANKS = [
  { xp: 0, title: "Çaylak" },
  { xp: 300, title: "Meraklı" },
  { xp: 800, title: "Kodcu" },
  { xp: 1400, title: "Algoritmacı" },
  { xp: 2000, title: "Pythonista" },
];

const PROFILE_COLORS = ["#ffd23f", "#6cb6ff", "#5fd68a", "#ff8f6b", "#c792ea", "#4fd1c5"];

function todayKey(date = new Date()) {
  // Yerel saate göre YYYY-AA-GG. toISOString UTC kullandığı için gece yarısı kayabilir.
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function daysBetween(a, b) {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const db = raw ? JSON.parse(raw) : null;
    if (db && Array.isArray(db.profiles)) return db;
  } catch {
    /* bozuk veri: sıfırdan başla */
  }
  return { profiles: [], currentId: null };
}

function saveDb(db) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  } catch {
    /* gizli sekme vb. durumlarda kayıt yapılamayabilir */
  }
}

function newProfile(name, color) {
  return {
    id: Math.random().toString(36).slice(2, 10),
    name,
    color,
    createdAt: Date.now(),
    xp: 0,
    streak: { count: 0, last: null },
    activity: {}, // { "2026-12-14": 3 }
    lessons: {}, // { [dersId]: { done, passed, quiz: {0:"right"}, code, solutionShown } }
    challenges: {}, // { [bolumId]: { done, code, solutionShown } }
  };
}

const Store = {
  db: loadDb(),

  listeners: new Set(),

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  commit() {
    saveDb(this.db);
    this.listeners.forEach((fn) => fn());
  },

  profiles() {
    return this.db.profiles;
  },

  current() {
    return this.db.profiles.find((p) => p.id === this.db.currentId) || null;
  },

  createProfile(name, color) {
    const p = newProfile(name.trim(), color);
    this.db.profiles.push(p);
    this.db.currentId = p.id;
    this.commit();
    return p;
  },

  signIn(id) {
    this.db.currentId = id;
    this.commit();
  },

  signOut() {
    this.db.currentId = null;
    this.commit();
  },

  deleteProfile(id) {
    this.db.profiles = this.db.profiles.filter((p) => p.id !== id);
    if (this.db.currentId === id) this.db.currentId = null;
    this.commit();
  },

  // ── İlerleme ────────────────────────────────────────────

  lesson(id) {
    const p = this.current();
    if (!p.lessons[id]) p.lessons[id] = { done: false, passed: false, quiz: {}, code: null, solutionShown: false };
    return p.lessons[id];
  },

  challenge(id) {
    const p = this.current();
    if (!p.challenges[id]) p.challenges[id] = { done: false, code: null, solutionShown: false };
    return p.challenges[id];
  },

  // Herhangi bir çalışma yapıldığında günlük seriyi ve aktivite haritasını günceller.
  touch() {
    const p = this.current();
    const today = todayKey();
    p.activity[today] = (p.activity[today] || 0) + 1;
    if (p.streak.last !== today) {
      const gap = p.streak.last ? daysBetween(p.streak.last, today) : null;
      p.streak.count = gap === 1 ? p.streak.count + 1 : 1;
      p.streak.last = today;
    }
  },

  addXp(amount) {
    const p = this.current();
    p.xp += amount;
    this.touch();
  },

  saveCode(kind, id, code) {
    const rec = kind === "lesson" ? this.lesson(id) : this.challenge(id);
    rec.code = code;
    saveDb(this.db); // her tuşta yeniden çizim yapmamak için sadece kaydediyoruz
  },

  markExercisePassed(lessonId) {
    const rec = this.lesson(lessonId);
    if (!rec.passed) {
      rec.passed = true;
      this.touch();
    }
    this.commit();
  },

  answerQuiz(lessonId, qIndex, correct) {
    const rec = this.lesson(lessonId);
    if (rec.quiz[qIndex] === "right") return 0;
    const firstTry = rec.quiz[qIndex] === undefined;
    rec.quiz[qIndex] = correct ? "right" : "wrong";
    let gained = 0;
    if (correct && firstTry) {
      gained = XP.quiz;
      this.addXp(gained);
    } else {
      this.touch();
    }
    this.commit();
    return gained;
  },

  completeLesson(lessonId) {
    const rec = this.lesson(lessonId);
    if (rec.done) return 0;
    rec.done = true;
    const gained = rec.solutionShown ? Math.round(XP.lesson / 2) : XP.lesson;
    this.addXp(gained);
    this.commit();
    return gained;
  },

  completeChallenge(unitId) {
    const rec = this.challenge(unitId);
    if (rec.done) return 0;
    rec.done = true;
    const gained = rec.solutionShown ? Math.round(XP.challenge / 2) : XP.challenge;
    this.addXp(gained);
    this.commit();
    return gained;
  },

  markSolutionShown(kind, id) {
    const rec = kind === "lesson" ? this.lesson(id) : this.challenge(id);
    rec.solutionShown = true;
    this.commit();
  },

  resetProgress() {
    const p = this.current();
    Object.assign(p, newProfile(p.name, p.color), { id: p.id, createdAt: p.createdAt });
    this.commit();
  },

  // ── Hesaplanan bilgiler ─────────────────────────────────

  isLessonDone(id, p = this.current()) {
    return Boolean(p.lessons[id]?.done);
  },

  isChallengeDone(id, p = this.current()) {
    return Boolean(p.challenges[id]?.done);
  },

  // Bir ders, bir önceki ders bitmişse (ve yeni bölümün ilk dersiyse önceki bölüm görevi de bitmişse) açılır.
  isLessonUnlocked(unitIndex, lessonIndex, p = this.current()) {
    if (unitIndex === 0 && lessonIndex === 0) return true;
    if (lessonIndex > 0) return this.isLessonDone(COURSE[unitIndex].lessons[lessonIndex - 1].id, p);
    return this.isChallengeDone(COURSE[unitIndex - 1].id, p);
  },

  isChallengeUnlocked(unitIndex, p = this.current()) {
    return COURSE[unitIndex].lessons.every((l) => this.isLessonDone(l.id, p));
  },

  // Sıradaki yapılacak iş: ilk bitmemiş ders ya da görev.
  nextStep(p = this.current()) {
    for (let u = 0; u < COURSE.length; u++) {
      const unit = COURSE[u];
      for (let l = 0; l < unit.lessons.length; l++) {
        if (!this.isLessonDone(unit.lessons[l].id, p)) return { kind: "lesson", unit, unitIndex: u, lesson: unit.lessons[l], lessonIndex: l };
      }
      if (!this.isChallengeDone(unit.id, p)) return { kind: "challenge", unit, unitIndex: u };
    }
    return null;
  },

  totals(p = this.current()) {
    const lessonsTotal = LESSON_INDEX.length;
    const lessonsDone = LESSON_INDEX.filter((x) => this.isLessonDone(x.lesson.id, p)).length;
    const challengesTotal = COURSE.length;
    const challengesDone = COURSE.filter((u) => this.isChallengeDone(u.id, p)).length;
    const pct = Math.round(((lessonsDone + challengesDone) / (lessonsTotal + challengesTotal)) * 100);
    return { lessonsTotal, lessonsDone, challengesTotal, challengesDone, pct };
  },

  rank(xp = this.current().xp) {
    let i = 0;
    while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
    const cur = RANKS[i];
    const next = RANKS[i + 1] || null;
    const progress = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
    return { level: i + 1, title: cur.title, next, progress };
  },

  // Seri bugün ya da dün devam ettiyse geçerlidir; daha eskiyse kırılmıştır.
  liveStreak(p = this.current()) {
    if (!p.streak.last) return 0;
    const gap = daysBetween(p.streak.last, todayKey());
    return gap <= 1 ? p.streak.count : 0;
  },
};

window.Store = Store;
window.XP = XP;
window.PROFILE_COLORS = PROFILE_COLORS;
window.todayKey = todayKey;
