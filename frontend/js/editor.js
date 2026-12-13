/*
 * Basit Python renklendirici ve kod editörü.
 *
 * Editör tekniği: şeffaf bir <textarea> tam olarak renkli bir <pre>'nin üstüne oturur.
 * Kullanıcı textarea'ya yazar, biz her değişiklikte alttaki <pre>'yi yeniden renklendiririz.
 * İkisi aynı yazı tipi, boyut ve boşlukları kullandığı için harfler birebir üst üste gelir.
 */

const PY_KEYWORDS = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
const PY_BUILTINS = new Set(
  "print len range int str float bool list dict set tuple type input sum min max abs round sorted reversed enumerate zip map filter any all open isinstance callable super self".split(" ")
);

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Sırası önemli: önce yorumlar ve metinler yakalanmalı ki içlerindeki kelimeler renklenmesin.
const TOKEN_RE = new RegExp(
  [
    /(#[^\n]*)/.source, // 1 yorum
    /([rRbBfF]{0,2}"""[\s\S]*?(?:"""|$)|[rRbBfF]{0,2}'''[\s\S]*?(?:'''|$))/.source, // 2 üç tırnaklı metin
    /([rRbBfF]{0,2}"(?:[^"\\\n]|\\.)*"?|[rRbBfF]{0,2}'(?:[^'\\\n]|\\.)*'?)/.source, // 3 metin
    /(\b\d+(?:\.\d+)?\b)/.source, // 4 sayı
    /(@[A-Za-z_][\w.]*)/.source, // 5 decorator
    /([A-Za-z_À-ɏ][\wÀ-ɏ]*)/.source, // 6 isim
  ].join("|"),
  "g"
);

function highlightPython(source) {
  let out = "";
  let last = 0;
  let prevWord = "";
  TOKEN_RE.lastIndex = 0;
  let m;
  while ((m = TOKEN_RE.exec(source))) {
    out += escapeHtml(source.slice(last, m.index));
    const text = escapeHtml(m[0]);
    if (m[1]) out += `<span class="t-com">${text}</span>`;
    else if (m[2] || m[3]) out += `<span class="t-str">${text}</span>`;
    else if (m[4]) out += `<span class="t-num">${text}</span>`;
    else if (m[5]) out += `<span class="t-dec">${text}</span>`;
    else if (m[6]) {
      const w = m[6];
      if (PY_KEYWORDS.has(w)) out += `<span class="t-kw">${text}</span>`;
      else if (prevWord === "def" || prevWord === "class") out += `<span class="t-def">${text}</span>`;
      else if (PY_BUILTINS.has(w)) out += `<span class="t-bi">${text}</span>`;
      else out += text;
      prevWord = w;
    }
    if (!m[6]) prevWord = "";
    last = m.index + m[0].length;
    if (m[0].length === 0) TOKEN_RE.lastIndex++;
  }
  out += escapeHtml(source.slice(last));
  return out;
}

/**
 * createEditor(container, { value, onChange, onRun, minLines })
 * Döndürdüğü nesne: { el, getValue, setValue, focus }
 */
function createEditor(container, options = {}) {
  const { value = "", onChange = () => {}, onRun = () => {}, minLines = 3 } = options;

  const wrap = document.createElement("div");
  wrap.className = "editor";
  wrap.innerHTML = `
    <div class="editor-gutter" aria-hidden="true"></div>
    <div class="editor-body">
      <pre class="editor-highlight" aria-hidden="true"><code></code></pre>
      <textarea class="editor-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Python kodu"></textarea>
    </div>`;
  container.appendChild(wrap);

  const gutter = wrap.querySelector(".editor-gutter");
  const code = wrap.querySelector(".editor-highlight code");
  const input = wrap.querySelector(".editor-input");
  input.value = value;

  function render() {
    // Sondaki boş satır da görünsün diye bir boşluk ekliyoruz.
    code.innerHTML = highlightPython(input.value) + "\n ";
    const lines = Math.max(input.value.split("\n").length, minLines);
    let nums = "";
    for (let i = 1; i <= lines; i++) nums += i + "\n";
    gutter.textContent = nums;
    wrap.style.setProperty("--lines", lines);
  }

  // Seçili alana metin yazar; execCommand geri alma (Ctrl+Z) geçmişini korur.
  function insert(text) {
    if (!document.execCommand("insertText", false, text)) {
      const { selectionStart: s, selectionEnd: e } = input;
      input.setRangeText(text, s, e, "end");
      input.dispatchEvent(new Event("input"));
    }
  }

  input.addEventListener("input", () => {
    render();
    onChange(input.value);
  });

  input.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      onRun();
      return;
    }
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      insert("    ");
      return;
    }
    if (e.key === "Tab" && e.shiftKey) {
      // Satır başındaki 4 boşluğu sil
      e.preventDefault();
      const s = input.selectionStart;
      const lineStart = input.value.lastIndexOf("\n", s - 1) + 1;
      const head = input.value.slice(lineStart, lineStart + 4);
      const n = head.length - head.trimStart().length;
      if (n > 0) {
        input.setSelectionRange(lineStart, lineStart + n);
        insert("");
        input.setSelectionRange(Math.max(lineStart, s - n), Math.max(lineStart, s - n));
      }
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      // Yeni satır önceki satırın girintisini korusun; ":" ile bitiyorsa 4 boşluk daha içeri girsin.
      e.preventDefault();
      const s = input.selectionStart;
      const lineStart = input.value.lastIndexOf("\n", s - 1) + 1;
      const line = input.value.slice(lineStart, s);
      let indent = line.match(/^ */)[0];
      if (/:\s*(#.*)?$/.test(line)) indent += "    ";
      insert("\n" + indent);
    }
  });

  // Uzun satırlarda yatay kaydırma iki katmanda aynı olmalı.
  input.addEventListener("scroll", () => {
    code.parentElement.scrollLeft = input.scrollLeft;
  });

  render();

  return {
    el: wrap,
    getValue: () => input.value,
    setValue(v) {
      input.value = v;
      render();
      onChange(v);
    },
    focus: () => input.focus(),
  };
}

window.highlightPython = highlightPython;
window.createEditor = createEditor;
window.escapeHtml = escapeHtml;
