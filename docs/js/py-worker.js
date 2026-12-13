/*
 * Python çalıştırıcısı (Web Worker).
 *
 * Neden ayrı bir worker? Kullanıcı sonsuz döngü yazarsa ana sayfa donmasın diye.
 * Ana sayfa bu worker'a kod gönderir; worker çok uzun sürerse ana sayfa onu kapatıp yenisini açar.
 */

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
importScripts(PYODIDE_URL + "pyodide.js");

const HARNESS = `
import ast, builtins, io, json, re, sys, traceback

def _input_yok(*args, **kwargs):
    raise RuntimeError("input() bu sitede çalışmıyor. Değeri bir değişkene yazarak dene.")

builtins.input = _input_yok


def _degerleri_yerlestir(kod, degerler):
    """Koddaki 'isim = ...' atamasını (çok satırlı olsa bile) verilen değerle değiştirir."""
    if not degerler:
        return kod
    satirlar = kod.split("\\n")
    agac = ast.parse(kod)
    eklenecek = []
    for ad, deger in degerler.items():
        bulundu = False
        for dugum in agac.body:
            if isinstance(dugum, ast.Assign) and any(isinstance(h, ast.Name) and h.id == ad for h in dugum.targets):
                bas, son = dugum.lineno - 1, dugum.end_lineno
                satirlar[bas:son] = [f"{ad} = {deger!r}"] + [""] * (son - bas - 1)
                bulundu = True
                break
        if not bulundu:
            eklenecek.append(f"{ad} = {deger!r}")
    return "\\n".join(eklenecek + satirlar)


def _calistir_ham(kod):
    """Kodu temiz bir alanda çalıştırır. (alan, çıktı, hata) döndürür."""
    tampon = io.StringIO()
    eski = sys.stdout
    sys.stdout = tampon
    alan = {"__name__": "__main__"}
    hata = None
    try:
        exec(compile(kod, "<kod>", "exec"), alan)
    except BaseException as e:
        hata = e
    finally:
        sys.stdout = eski
    return alan, tampon.getvalue(), hata


def _hata_bilgisi(e):
    satir = None
    if isinstance(e, SyntaxError) and e.filename == "<kod>":
        satir = e.lineno
    else:
        for kare in reversed(traceback.extract_tb(e.__traceback__)):
            if kare.filename == "<kod>":
                satir = kare.lineno
                break
    mesaj = e.msg if isinstance(e, SyntaxError) else str(e)
    return {"type": type(e).__name__, "message": mesaj, "line": satir}


def _calistir(kod, testler):
    alan, cikti, hata = _calistir_ham(kod)
    sonuc = {"output": cikti, "error": _hata_bilgisi(hata) if hata else None, "test": None}

    if testler and hata is None:
        def yeniden_calistir(**degerler):
            _, c, h = _calistir_ham(_degerleri_yerlestir(kod, degerler))
            if h is not None:
                raise h
            return c

        test_alani = dict(alan)
        test_alani.update({"cikti": cikti, "kod": kod, "yeniden_calistir": yeniden_calistir})
        eski = sys.stdout
        sys.stdout = io.StringIO()  # testler sırasında kullanıcı fonksiyonlarının yazdıkları görünmesin
        try:
            exec(compile(testler, "<test>", "exec"), test_alani)
            sonuc["test"] = {"ok": True}
        except AssertionError as e:
            sonuc["test"] = {"ok": False, "message": str(e) or "Test geçmedi."}
        except BaseException as e:
            sonuc["test"] = {"ok": False, "message": f"Kodun test sırasında hata verdi: {type(e).__name__}: {e}"}
        finally:
            sys.stdout = eski
    elif testler:
        sonuc["test"] = {"ok": False, "message": "Önce koddaki hatayı düzeltmelisin."}

    return json.dumps(sonuc, ensure_ascii=False)
`;

let pyodide = null;

const ready = loadPyodide({ indexURL: PYODIDE_URL })
  .then((instance) => {
    pyodide = instance;
    pyodide.runPython(HARNESS);
    postMessage({ type: "ready" });
  })
  .catch((err) => {
    postMessage({ type: "load-error", message: String(err) });
  });

self.onmessage = async (event) => {
  const { id, code, tests } = event.data;
  await ready;
  if (!pyodide) return;
  try {
    pyodide.globals.set("_kod", code);
    pyodide.globals.set("_testler", tests || "");
    const json = pyodide.runPython("_calistir(_kod, _testler)");
    postMessage({ type: "result", id, ...JSON.parse(json) });
  } catch (err) {
    postMessage({
      type: "result",
      id,
      output: "",
      error: { type: "İç hata", message: String(err), line: null },
      test: null,
    });
  }
};
