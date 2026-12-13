/*
 * Ana sayfa tarafındaki Python çalıştırıcısı.
 * py-worker.js ile mesajlaşır; aynı anda tek bir kod çalıştırır ve süre sınırı koyar.
 */

const RUN_TIMEOUT_MS = 5000;

class PythonRunner {
  constructor() {
    this.worker = null;
    this.readyPromise = null;
    this.state = "idle"; // idle | loading | ready | error
    this.listeners = new Set();
    this.nextId = 1;
    this.pending = null;
    this.chain = Promise.resolve();
  }

  onState(fn) {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  setState(state) {
    this.state = state;
    this.listeners.forEach((fn) => fn(state));
  }

  // Worker'ı başlatır. Birden çok kez çağrılırsa aynı sözü (promise) döndürür.
  start() {
    if (this.readyPromise) return this.readyPromise;
    this.setState("loading");
    this.worker = new Worker("js/py-worker.js?v=4");
    this.readyPromise = new Promise((resolve, reject) => {
      this.worker.onmessage = (event) => {
        const msg = event.data;
        if (msg.type === "ready") {
          this.setState("ready");
          resolve();
        } else if (msg.type === "load-error") {
          this.setState("error");
          this.readyPromise = null;
          reject(new Error(msg.message));
        } else if (msg.type === "result" && this.pending && msg.id === this.pending.id) {
          clearTimeout(this.pending.timer);
          this.pending.resolve(msg);
          this.pending = null;
        }
      };
    });
    return this.readyPromise;
  }

  // Süre aşılırsa worker'ı tamamen kapatıp yenisini başlatırız; donmuş Python'u durdurmanın tek yolu budur.
  restart() {
    if (this.worker) this.worker.terminate();
    this.worker = null;
    this.readyPromise = null;
    return this.start();
  }

  run(code, tests = "") {
    // Çalıştırmaları sıraya koyuyoruz; biri bitmeden diğeri başlamasın.
    const job = this.chain.then(() => this.runNow(code, tests));
    this.chain = job.catch(() => {});
    return job;
  }

  async runNow(code, tests) {
    await this.start();
    const id = this.nextId++;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.pending = null;
        resolve({
          output: "",
          error: {
            type: "Süre doldu",
            message: `Kod ${RUN_TIMEOUT_MS / 1000} saniyede bitmedi. Sonsuz bir döngü olabilir mi?`,
            line: null,
          },
          test: tests ? { ok: false, message: "Kod zamanında bitmediği için test edilemedi." } : null,
        });
        this.restart().catch(() => {});
      }, RUN_TIMEOUT_MS);
      this.pending = { id, resolve, timer };
      this.worker.postMessage({ id, code, tests });
    });
  }
}

window.runner = new PythonRunner();
