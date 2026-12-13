# Python Pathfinder

Python'u sıfırdan, adım adım ve yazarak öğrenmek için hazırlanmış bir web sitesi. Dersler kısa, örnekler tarayıcıda çalışıyor ve her adımda küçük bir ödül var. Kurulum ya da hesap gerekmiyor.

**Canlı site:** [furkaneneskum.github.io/python-pathfinder](https://furkaneneskum.github.io/python-pathfinder/)

![Giriş ekranı](assets/screenshots/01-giris.png)

## Neler var?

- **20 ders, 6 bölüm:** İlk adımlar, karar vermek, döngüler, veri yapıları, fonksiyonlar, hatalar/sınıflar/modüller.
- **Adım adım dersler:** Her ders 3–4 kısa adımdan oluşuyor. Her adımda değiştirilip çalıştırılabilen bir örnek var.
- **Otomatik kontrol edilen alıştırmalar:** Yazılan kod, arka planda Python testleriyle farklı değerler denenerek kontrol ediliyor. Sadece çıktıyı ezberleyip yazmak yetmiyor.
- **Kısa testler:** Her dersin sonunda 3 soru ve açıklamaları.
- **Bölüm görevleri:** Her bölüm bir problemle bitiyor (FizzBuzz, şifre gücü, kütüphane sınıfı…). Görevi çözmek sonraki bölümü açıyor.
- **XP, unvan ve günlük seri:** Çaylak'tan Pythonista'ya beş unvan.
- **Profiller:** Sadece adla giriş yapılıyor; aynı tarayıcıda birden fazla kişi kendi ilerlemesiyle çalışabiliyor.
- **Serbest editör, açık/koyu tema ve mobil uyumlu görünüm.**

| Ana sayfa | Ders |
| --- | --- |
| ![Ana sayfa](assets/screenshots/02-ana-sayfa.png) | ![Ders](assets/screenshots/03-ders.png) |
| ![Alıştırma](assets/screenshots/04-alistirma.png) | ![Test](assets/screenshots/05-test.png) |
| ![Serbest editör](assets/screenshots/06-editor.png) | ![Açık tema](assets/screenshots/07-acik-tema.png) |

![Mobil](assets/screenshots/08-mobil.png)

## Nasıl çalışıyor?

Site tamamen statik ve GitHub Pages üzerinde yayınlanıyor. Sunucu tarafı yok.

- **Python tarayıcıda çalışıyor:** [Pyodide](https://pyodide.org) (WebAssembly'ye derlenmiş CPython) ile. Kod hiçbir yere gönderilmiyor.
- **Kod ayrı bir Web Worker'da çalışıyor:** Böylece sonsuz döngü sayfayı dondurmuyor; 5 saniyeyi geçen kod durdurulup worker yeniden başlatılıyor.
- **Testler:** Her alıştırmanın Python ile yazılmış testleri var. Testler kullanıcının kodunu farklı başlangıç değerleriyle yeniden çalıştırabiliyor (örneğin `sicaklik = -5` için de doğru sonuç veriyor mu?).
- **Kayıt:** Profiller, ilerleme ve yazılan kodlar tarayıcının `localStorage` alanında tutuluyor.
- **Bağımlılık yok:** Arayüz düz HTML, CSS ve JavaScript ile yazıldı. Kod renklendirme ve editör de projenin içinde.

```
frontend/
  index.html
  css/app.css        Tüm stiller (koyu ve açık tema değişkenleri dahil)
  js/lessons.js      Müfredat: dersler, örnekler, alıştırmalar, testler
  js/store.js        Profiller, XP, seri ve ilerleme kaydı
  js/editor.js       Python renklendirici ve kod editörü
  js/runner.js       Kodu worker'a gönderen, süre sınırı koyan katman
  js/py-worker.js    Pyodide'ı yükleyen ve kodu çalıştıran Web Worker
  js/app.js          Sayfalar ve yönlendirme
docs/                GitHub Pages yayın klasörü (frontend/ kopyası)
backend/             Önceki sürümden kalan isteğe bağlı FastAPI API'si (yeni arayüz kullanmıyor)
```

## Yerelde çalıştırma

```bash
cd frontend
python -m http.server 8000
```

Sonra tarayıcıda `http://127.0.0.1:8000` adresini aç. Python ilk açılışta internetten (jsDelivr) indirildiği için bağlantı gerekiyor.

## Yeni ders eklemek

`frontend/js/lessons.js` içinde ilgili bölümün `lessons` dizisine bir nesne eklemek yeterli:

```js
{
  id: "yeni-ders",
  title: "Başlık",
  summary: "Kısa açıklama",
  minutes: 7,
  steps: [{ text: "Açıklama, `kod` ve **kalın** desteklenir.", code: py`print("örnek")` }],
  exercise: { prompt: "...", starter: py`...`, hint: "...", solution: py`...`, tests: py`assert ...` },
  quiz: [{ q: "Soru?", options: ["A", "B"], answer: 1, why: "Açıklama" }],
}
```

Testlerin içinden `cikti` (ekrana yazılanlar), `kod` (yazılan kaynak kod), `yeniden_calistir(degisken=deger)` ve kullanıcının tanımladığı tüm değişkenler kullanılabilir.

## Yayına alma

1. Değişiklikleri `frontend/` klasöründe yap. Tarayıcı önbelleği yüzünden eski sürüm görünmesin diye `index.html` ve `runner.js` içindeki `?v=` numarasını bir artır.
2. `docs/` klasörüne kopyala: Windows'ta `.\scripts\sync-docs.ps1`, macOS/Linux'ta `rm -rf docs/* && cp -r frontend/. docs/`
3. `main` dalına gönder. GitHub Pages `main` → `/docs` kaynağından otomatik yayınlar.

## Lisans

Kişisel eğitim projesi · [Furkan Enes Kum](https://github.com/furkaneneskum)
