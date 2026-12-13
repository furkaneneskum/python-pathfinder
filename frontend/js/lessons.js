/*
 * Müfredat verisi.
 * Her bölümün (unit) dersleri ve bir bölüm görevi (challenge) vardır.
 * Her ders: kısa adımlar (metin + çalıştırılabilir örnek), bir alıştırma ve küçük bir test.
 *
 * Alıştırma testleri Python ile yazılır ve kullanıcının kodu çalıştıktan sonra çalışır.
 * Testlerin içinden şunlara erişilebilir:
 *   cikti               -> kullanıcının kodunun ekrana yazdığı her şey (metin)
 *   kod                 -> kullanıcının yazdığı kaynak kod
 *   yeniden_calistir()  -> kodu farklı başlangıç değerleriyle tekrar çalıştırır, çıktıyı döndürür
 *   ve kullanıcının tanımladığı tüm değişkenler / fonksiyonlar
 */

// Şablon metinlerdeki ortak girintiyi siler; böylece kodları dosyada düzgün girintili yazabiliyoruz.
// strings.raw kullanıyoruz ki Python kodundaki "\n" gibi kaçış dizileri JavaScript tarafından
// gerçek satır sonuna çevrilmesin, Python'a olduğu gibi gitsin.
function py(strings, ...values) {
  const raw = strings.raw.reduce((acc, s, i) => acc + s + (i < values.length ? values[i] : ""), "");
  const lines = raw.replace(/^\n/, "").replace(/\s+$/, "").split("\n");
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut)).join("\n");
}

const COURSE = [
  /* ───────────────────────────── 1. İLK ADIMLAR ───────────────────────────── */
  {
    id: "ilk-adimlar",
    title: "İlk Adımlar",
    summary: "Ekrana yazdırma, değişkenler, sayılar ve metinler.",
    lessons: [
      {
        id: "merhaba",
        title: "Ekrana yazdırmak",
        summary: "print() ve yorum satırları",
        minutes: 6,
        steps: [
          {
            text: "Python kodu yukarıdan aşağıya, satır satır çalışır. Ekrana bir şey yazdırmak için `print()` kullanılır. Metinler tırnak içinde yazılır.\n\nAşağıdaki kodu çalıştır, sonra tırnak içindeki metni değiştirip tekrar dene.",
            code: py`
              print("Merhaba, Python!")
            `,
          },
          {
            text: "Her `print` yeni bir satıra yazar. Sayıları tırnaksız yazabilirsin.",
            code: py`
              print("Bugün öğreneceğim:")
              print("Python")
              print(2026)
            `,
          },
          {
            text: "`print` virgülle ayrılmış birden fazla değeri alabilir ve aralarına bir boşluk koyar.",
            code: py`
              print("Yaş:", 21)
              print("Bir", "iki", "üç")
            `,
          },
          {
            text: "`#` ile başlayan kısımlar **yorumdur**. Python onları okumaz; kendine ya da kodu okuyacak kişiye not bırakmak için kullanılır.",
            code: py`
              # Bu satır çalışmaz
              print("Bu satır çalışır")  # satırın sonuna da yorum yazılabilir
            `,
          },
        ],
        exercise: {
          prompt: "Ekrana iki satır yazdır: ilk satırda `Merhaba`, ikinci satırda `Python öğreniyorum` yazsın.",
          starter: py`
            # Kodunu buraya yaz
          `,
          hint: "İki ayrı `print()` satırı yeterli. Metinleri tırnak içine almayı unutma.",
          solution: py`
            print("Merhaba")
            print("Python öğreniyorum")
          `,
          tests: py`
            satirlar = [s.strip() for s in cikti.strip().splitlines()]
            assert len(satirlar) == 2, f"Tam olarak 2 satır yazdırmalısın, senin kodun {len(satirlar)} satır yazdı."
            assert satirlar[0] == "Merhaba", f"İlk satır 'Merhaba' olmalı, senin çıktın: '{satirlar[0]}'"
            assert satirlar[1] == "Python öğreniyorum", f"İkinci satır 'Python öğreniyorum' olmalı, senin çıktın: '{satirlar[1]}'"
          `,
        },
        quiz: [
          {
            q: 'print("2 + 3") ekrana ne yazar?',
            options: ["5", "2 + 3", "Hata verir"],
            answer: 1,
            why: "Tırnak içindeki her şey metindir; Python onu hesaplamaz, olduğu gibi yazar.",
          },
          {
            q: "# ile başlayan bir satıra ne olur?",
            options: ["Ekrana yazdırılır", "Python tarafından atlanır", "Hata verir"],
            answer: 1,
            why: "# yorum başlatır. Yorumlar sadece insanlar içindir.",
          },
          {
            q: 'print("A", "B") çıktısı hangisidir?',
            options: ["AB", "A B", "A,B"],
            answer: 1,
            why: "Virgülle verilen değerlerin arasına print bir boşluk koyar.",
          },
        ],
      },
      {
        id: "degiskenler",
        title: "Değişkenler",
        summary: "Değerlere isim vermek",
        minutes: 7,
        steps: [
          {
            text: "Değişken, bir değere verdiğin isimdir. `=` işareti sağdaki değeri soldaki isme bağlar. Sonra o ismi kullanarak değere ulaşırsın.",
            code: py`
              isim = "Ada"
              yas = 20
              print(isim)
              print(yas)
            `,
          },
          {
            text: "Değişkenin değeri sonradan değişebilir. Python her zaman **en son atanan** değeri kullanır.",
            code: py`
              puan = 10
              print(puan)
              puan = 25
              print(puan)
            `,
          },
          {
            text: "Bir değişkeni hesapta kullanıp sonucu yine kendisine atayabilirsin. Sağ taraf önce hesaplanır, sonra sola yazılır.",
            code: py`
              adim = 1
              adim = adim + 1
              print(adim)
            `,
          },
          {
            text: "İsimler harf ya da `_` ile başlar ve boşluk içermez. Ne tuttuğunu anlatan isimler seç: `x` yerine `ogrenci_sayisi`. Python büyük-küçük harfe duyarlıdır; `Yas` ile `yas` farklı değişkenlerdir.",
            code: py`
              ogrenci_sayisi = 30
              sinif_adi = "3-B"
              print(sinif_adi, ogrenci_sayisi)
            `,
          },
        ],
        exercise: {
          prompt: "`kitap` adında bir değişkene sevdiğin bir kitabın adını (metin), `sayfa` adında bir değişkene sayfa sayısını (sayı) ata. Sonra ikisini tek bir `print` ile yazdır.",
          starter: py`
            # kitap = ...
            # sayfa = ...
          `,
          hint: "Metin tırnak içinde, sayı tırnaksız yazılır: `sayfa = 320`. Yazdırırken `print(kitap, sayfa)`.",
          solution: py`
            kitap = "Küçük Prens"
            sayfa = 112
            print(kitap, sayfa)
          `,
          tests: py`
            assert "kitap" in globals(), "kitap adında bir değişken bulamadım."
            assert "sayfa" in globals(), "sayfa adında bir değişken bulamadım."
            assert isinstance(kitap, str), "kitap bir metin olmalı; değeri tırnak içinde yaz."
            assert isinstance(sayfa, int), "sayfa bir tam sayı olmalı; tırnaksız yaz, örneğin 320."
            assert kitap in cikti and str(sayfa) in cikti, "İki değişkeni de ekrana yazdırmayı unutma."
          `,
        },
        quiz: [
          {
            q: "x = 5, sonra x = 8 yazılırsa print(x) ne yazar?",
            options: ["5", "8", "13"],
            answer: 1,
            why: "Son atama geçerlidir; ilk değer üzerine yazılır.",
          },
          {
            q: "Hangisi geçerli bir değişken adıdır?",
            options: ["2sayi", "toplam puan", "toplam_puan"],
            answer: 2,
            why: "İsimler rakamla başlayamaz ve boşluk içeremez. Kelimeleri _ ile ayırırız.",
          },
          {
            q: 'Ad = "Ece" yazıp print(ad) dersen ne olur?',
            options: ["Ece yazar", "Hata verir", "Boş satır yazar"],
            answer: 1,
            why: "Ad ve ad farklı isimlerdir. ad tanımlanmadığı için NameError oluşur.",
          },
        ],
      },
      {
        id: "sayilar",
        title: "Sayılar ve işlemler",
        summary: "Aritmetik, bölme türleri, int ve float",
        minutes: 7,
        steps: [
          {
            text: "Python bir hesap makinesi gibi çalışır: toplama `+`, çıkarma `-`, çarpma `*`, bölme `/`.",
            code: py`
              print(7 + 3)
              print(7 - 3)
              print(7 * 3)
              print(7 / 3)
            `,
          },
          {
            text: "`/` her zaman ondalıklı sonuç verir. Tam kısmı almak için `//`, bölümden kalanı almak için `%` kullanılır. `%` bir sayının tek mi çift mi olduğunu anlamak için çok kullanılır.",
            code: py`
              print(17 // 5)
              print(17 % 5)
              print(10 / 2)
            `,
          },
          {
            text: "Üs almak için `**`. İşlem önceliği matematikteki gibidir: önce parantez, sonra çarpma-bölme, sonra toplama-çıkarma.",
            code: py`
              print(2 ** 10)
              print(2 + 3 * 4)
              print((2 + 3) * 4)
            `,
          },
          {
            text: "Tam sayıların türü `int`, ondalıklı sayılarınki `float`. `type()` bir değerin türünü söyler, `round()` yuvarlar.",
            code: py`
              print(type(5))
              print(type(2.5))
              print(round(3.14159, 2))
            `,
          },
        ],
        exercise: {
          prompt: "Bir dikdörtgenin eni ve boyu verilmiş. `alan` ve `cevre` değişkenlerini bu iki değişkeni kullanarak hesapla ve ikisini de yazdır.",
          starter: py`
            en = 7
            boy = 4

            # alan = ?
            # cevre = ?
          `,
          hint: "Alan = en × boy, çevre = 2 × (en + boy). Sayıları elle yazma, `en` ve `boy` değişkenlerini kullan.",
          solution: py`
            en = 7
            boy = 4

            alan = en * boy
            cevre = 2 * (en + boy)
            print(alan)
            print(cevre)
          `,
          tests: py`
            assert "alan" in globals() and "cevre" in globals(), "alan ve cevre değişkenlerini oluşturmalısın."
            assert alan == en * boy, f"Alan {en * boy} olmalı, senin hesabın {alan}."
            assert cevre == 2 * (en + boy), f"Çevre {2 * (en + boy)} olmalı, senin hesabın {cevre}."
            assert str(alan) in cikti and str(cevre) in cikti, "Alanı ve çevreyi ekrana yazdırmayı unutma."
            yeni = yeniden_calistir(en=10, boy=3)
            assert "30" in yeni and "26" in yeni, "Sonuçları elle yazmışsın gibi görünüyor; en ve boy değişkenlerini kullan."
          `,
        },
        quiz: [
          {
            q: "17 % 5 kaçtır?",
            options: ["3", "2", "3.4"],
            answer: 1,
            why: "17'nin içinde 3 tane 5 var (15), geriye 2 kalır.",
          },
          {
            q: "10 / 2 ne yazdırır?",
            options: ["5", "5.0", "2"],
            answer: 1,
            why: "/ her zaman float döndürür, sonuç tam olsa bile.",
          },
          {
            q: "2 + 3 * 4 kaçtır?",
            options: ["20", "14", "24"],
            answer: 1,
            why: "Önce çarpma yapılır: 3 * 4 = 12, sonra 2 eklenir.",
          },
        ],
      },
      {
        id: "metinler",
        title: "Metinlerle çalışmak",
        summary: "Birleştirme, f-string ve metin metotları",
        minutes: 8,
        steps: [
          {
            text: "Metinlerin türü `str`'dir. `+` iki metni birleştirir, `*` bir metni tekrarlar.",
            code: py`
              ad = "Python"
              print("Merhaba " + ad)
              print("-" * 20)
            `,
          },
          {
            text: "Metinle sayıyı `+` ile birleştiremezsin. Önce `str()` ile sayıyı metne çevirmen gerekir. Tersi için `int()` kullanılır.",
            code: py`
              yas = 21
              print("Yaşım " + str(yas))
              print(int("40") + 2)
            `,
          },
          {
            text: "En rahat yol **f-string**: tırnağın başına `f` koy, değişkenleri süslü parantez içine yaz. Python hepsini metne kendisi çevirir.",
            code: py`
              ad = "Deniz"
              puan = 92
              print(f"{ad} sınavdan {puan} aldı.")
            `,
          },
          {
            text: "Metinlerin hazır metotları vardır: `upper()`, `lower()`, `replace()`. `len()` uzunluğu verir. Karakterlere 0'dan başlayan sıra numarasıyla (index) ulaşılır.",
            code: py`
              kelime = "python"
              print(kelime.upper())
              print(len(kelime))
              print(kelime[0])
              print(kelime.replace("p", "P"))
            `,
          },
        ],
        exercise: {
          prompt: "Verilen değişkenlerle, f-string kullanarak tam olarak şu satırı yazdır:\n\n`ADA şu an PYTHON öğreniyor`",
          starter: py`
            ad = "ada"
            dil = "python"

          `,
          hint: "Süslü parantezin içinde metot çağırabilirsin: `{ad.upper()}`.",
          solution: py`
            ad = "ada"
            dil = "python"

            print(f"{ad.upper()} şu an {dil.upper()} öğreniyor")
          `,
          tests: py`
            beklenen = f"{ad.upper()} şu an {dil.upper()} öğreniyor"
            assert cikti.strip() == beklenen, f"Beklenen: {beklenen}\nSenin çıktın: {cikti.strip()}"
            assert "f\"" in kod or "f'" in kod, "Bu alıştırmada f-string kullanmayı dene."
          `,
        },
        quiz: [
          {
            q: '"ab" * 3 sonucu nedir?',
            options: ["ababab", "ab3", "Hata verir"],
            answer: 0,
            why: "Bir metni bir sayıyla çarpmak onu o kadar kez tekrarlar.",
          },
          {
            q: '"Yaş: " + 21 ne olur?',
            options: ["Yaş: 21 yazar", "TypeError verir", "Yaş:21 yazar"],
            answer: 1,
            why: "str ile int toplanamaz. str(21) ya da f-string kullanmalısın.",
          },
          {
            q: 'len("merhaba") kaçtır?',
            options: ["6", "7", "8"],
            answer: 1,
            why: "m-e-r-h-a-b-a: yedi karakter.",
          },
        ],
      },
    ],
    challenge: {
      title: "Kafe fişi",
      prompt: "Bir kafe için küçük bir fiş yazdır. Değişkenleri kullanarak tam olarak şu iki satırı üret:\n\n`3 x Latte`\n`Toplam: 255 TL`\n\nDeğerler değişirse fiş de doğru değişmeli.",
      starter: py`
        urun = "Latte"
        fiyat = 85
        adet = 3

      `,
      hint: "Önce `toplam = fiyat * adet` hesapla, sonra iki f-string ile yazdır.",
      solution: py`
        urun = "Latte"
        fiyat = 85
        adet = 3

        toplam = fiyat * adet
        print(f"{adet} x {urun}")
        print(f"Toplam: {toplam} TL")
      `,
      tests: py`
        def kontrol(cik, urun, fiyat, adet):
            satirlar = [s.strip() for s in cik.strip().splitlines()]
            beklenen = [f"{adet} x {urun}", f"Toplam: {fiyat * adet} TL"]
            assert satirlar == beklenen, "Beklenen:\n" + "\n".join(beklenen) + "\n\nSenin çıktın:\n" + cik.strip()

        kontrol(cikti, urun, fiyat, adet)
        kontrol(yeniden_calistir(urun="Çay", fiyat=15, adet=4), "Çay", 15, 4)
      `,
    },
  },

  /* ───────────────────────────── 2. KARAR VERMEK ───────────────────────────── */
  {
    id: "karar-vermek",
    title: "Karar Vermek",
    summary: "Karşılaştırmalar, if-elif-else ve mantıksal operatörler.",
    lessons: [
      {
        id: "dogru-yanlis",
        title: "Doğru ya da yanlış",
        summary: "bool ve karşılaştırma operatörleri",
        minutes: 6,
        steps: [
          {
            text: "Bir karşılaştırmanın sonucu ya `True` (doğru) ya da `False` (yanlış) olur. Bu türe `bool` denir.",
            code: py`
              print(5 > 3)
              print(5 < 3)
              print(type(True))
            `,
          },
          {
            text: "Operatörler: `==` eşit mi, `!=` farklı mı, `>=` büyük ya da eşit mi, `<=` küçük ya da eşit mi.\n\nDikkat: tek `=` atama yapar, çift `==` karşılaştırır.",
            code: py`
              sifre = "1234"
              print(sifre == "1234")
              print(sifre != "abcd")
              print(18 >= 18)
            `,
          },
          {
            text: "Metinler de karşılaştırılabilir ama büyük-küçük harf önemlidir. `in` bir metnin başka bir metnin içinde geçip geçmediğine bakar.",
            code: py`
              print("elma" == "Elma")
              print("py" in "python")
            `,
          },
        ],
        exercise: {
          prompt: "`ehliyet_alabilir` değişkenine, `yas` 18 veya daha büyükse `True`, değilse `False` ata ve yazdır. Sonucu elle yazma, bir karşılaştırma kullan.",
          starter: py`
            yas = 17

          `,
          hint: "Karşılaştırmanın kendisi zaten True ya da False'tur: `ehliyet_alabilir = yas >= 18`",
          solution: py`
            yas = 17

            ehliyet_alabilir = yas >= 18
            print(ehliyet_alabilir)
          `,
          tests: py`
            assert "ehliyet_alabilir" in globals(), "ehliyet_alabilir adında bir değişken bulamadım."
            assert isinstance(ehliyet_alabilir, bool), "Değer True ya da False olmalı."
            assert ehliyet_alabilir == (yas >= 18), "Sonuç yanlış görünüyor; 18 dahil mi, kontrol et."
            assert yeniden_calistir(yas=18).strip() == "True", "yas = 18 olduğunda True yazmalı."
            assert yeniden_calistir(yas=12).strip() == "False", "yas = 12 olduğunda False yazmalı."
          `,
        },
        quiz: [
          {
            q: "10 == 10.0 sonucu nedir?",
            options: ["True", "False", "Hata verir"],
            answer: 0,
            why: "Değerleri aynı olduğu için eşittirler; int ile float karşılaştırılabilir.",
          },
          {
            q: "= ile == arasındaki fark nedir?",
            options: ["İkisi aynıdır", "= atar, == karşılaştırır", "== atar, = karşılaştırır"],
            answer: 1,
            why: "x = 5 değeri atar; x == 5 ise 'x, 5'e eşit mi?' diye sorar.",
          },
          {
            q: '"Py" in "python" sonucu nedir?',
            options: ["True", "False"],
            answer: 1,
            why: "Büyük P ile küçük p farklı karakterlerdir.",
          },
        ],
      },
      {
        id: "if-else",
        title: "if, elif ve else",
        summary: "Koşula göre farklı kod çalıştırmak",
        minutes: 8,
        steps: [
          {
            text: "`if`, koşul doğruysa altındaki bloğu çalıştırır. Blok, 4 boşluk içeriden başlayan satırlardır. Satırın sonundaki `:` işaretini unutma.",
            code: py`
              sicaklik = 30
              if sicaklik > 25:
                  print("Hava sıcak")
                  print("Su içmeyi unutma")
              print("Bu satır her zaman çalışır")
            `,
          },
          {
            text: "`else`, koşul yanlış olduğunda çalışır. İkisinden yalnızca biri çalışır.",
            code: py`
              sayi = 7
              if sayi % 2 == 0:
                  print("Çift")
              else:
                  print("Tek")
            `,
          },
          {
            text: "Birden fazla seçenek için `elif` kullanılır. Python koşullara yukarıdan aşağı bakar, **ilk doğru olanı** çalıştırır ve gerisini atlar. Bu yüzden sıralama önemlidir.",
            code: py`
              puan = 72
              if puan >= 85:
                  print("Pekiyi")
              elif puan >= 70:
                  print("İyi")
              elif puan >= 50:
                  print("Geçti")
              else:
                  print("Kaldı")
            `,
          },
        ],
        exercise: {
          prompt: "`sicaklik` 0'ın altındaysa `Donuyor`, 0 ile 19 arasındaysa `Serin`, 20 veya üstündeyse `Sıcak` yazdır. Kodun her sıcaklık değeri için doğru çalışmalı.",
          starter: py`
            sicaklik = 12

          `,
          hint: "En uçtan başla: önce `if sicaklik < 0`, sonra `elif sicaklik < 20`, en sonda `else`.",
          solution: py`
            sicaklik = 12

            if sicaklik < 0:
                print("Donuyor")
            elif sicaklik < 20:
                print("Serin")
            else:
                print("Sıcak")
          `,
          tests: py`
            for deger, beklenen in [(-5, "Donuyor"), (0, "Serin"), (19, "Serin"), (20, "Sıcak"), (35, "Sıcak")]:
                sonuc = yeniden_calistir(sicaklik=deger).strip()
                assert sonuc == beklenen, f"sicaklik = {deger} için '{beklenen}' bekleniyordu, '{sonuc}' çıktı."
          `,
        },
        quiz: [
          {
            q: "Python'da if bloğunu ne belirler?",
            options: ["Süslü parantez", "Girinti (satır başındaki boşluk)", "Noktalı virgül"],
            answer: 1,
            why: "Python bloğu girintiden anlar. Aynı bloktaki satırlar aynı hizada olmalıdır.",
          },
          {
            q: 'puan = 90 iken önce "if puan >= 50: Geçti", sonra "elif puan >= 85: Pekiyi" yazılırsa ne yazar?',
            options: ["Geçti", "Pekiyi", "İkisi de"],
            answer: 0,
            why: "İlk doğru koşul çalışır, gerisine bakılmaz. Bu yüzden en dar koşul en üste yazılır.",
          },
          {
            q: "else bloğu ne zaman çalışır?",
            options: ["Her zaman", "Üstteki koşulların hiçbiri doğru değilse", "İlk koşul doğruysa"],
            answer: 1,
            why: "else, hiçbir if/elif tutmadığında devreye giren son seçenektir.",
          },
        ],
      },
      {
        id: "mantiksal",
        title: "and, or, not",
        summary: "Koşulları birleştirmek",
        minutes: 7,
        steps: [
          {
            text: "`and` için iki koşulun da doğru olması gerekir. `or` için birinin doğru olması yeter.",
            code: py`
              yas = 20
              ogrenci = True
              print(yas >= 18 and ogrenci)
              print(yas < 12 or ogrenci)
            `,
          },
          {
            text: "`not` sonucu tersine çevirir.",
            code: py`
              yagmur = False
              if not yagmur:
                  print("Şemsiye gerekmez")
            `,
          },
          {
            text: "Bir değerin aralıkta olup olmadığını Python'da matematikteki gibi tek satırda yazabilirsin.",
            code: py`
              puan = 105
              if 0 <= puan <= 100:
                  print("Geçerli puan")
              else:
                  print("Puan 0 ile 100 arasında olmalı")
            `,
          },
          {
            text: "Boş metin `\"\"`, `0` ve boş liste koşul içinde `False` gibi davranır. Bu sayede \"değer girilmiş mi?\" kontrolü kısa yazılır.",
            code: py`
              ad = ""
              if ad:
                  print("Merhaba", ad)
              else:
                  print("Ad girilmedi")
            `,
          },
        ],
        exercise: {
          prompt: "Bir yılın artık yıl olup olmadığını bul. Kural: 4'e bölünen yıllar artık yıldır; ama 100'e bölünüp 400'e bölünmeyenler değildir.\n\nArtık yılsa `Artık yıl`, değilse `Artık yıl değil` yazdır.",
          starter: py`
            yil = 2024

          `,
          hint: "Tek koşulla yazılabilir: `(yil % 4 == 0 and yil % 100 != 0) or yil % 400 == 0`",
          solution: py`
            yil = 2024

            if (yil % 4 == 0 and yil % 100 != 0) or yil % 400 == 0:
                print("Artık yıl")
            else:
                print("Artık yıl değil")
          `,
          tests: py`
            for y, artik in [(2024, True), (2023, False), (1900, False), (2000, True), (2100, False)]:
                beklenen = "Artık yıl" if artik else "Artık yıl değil"
                sonuc = yeniden_calistir(yil=y).strip()
                assert sonuc == beklenen, f"yil = {y} için '{beklenen}' bekleniyordu, '{sonuc}' çıktı."
          `,
        },
        quiz: [
          {
            q: "True and False sonucu nedir?",
            options: ["True", "False"],
            answer: 1,
            why: "and için iki tarafın da doğru olması gerekir.",
          },
          {
            q: "False or True sonucu nedir?",
            options: ["True", "False"],
            answer: 0,
            why: "or için bir tarafın doğru olması yeterlidir.",
          },
          {
            q: "not (3 > 1) sonucu nedir?",
            options: ["True", "False"],
            answer: 1,
            why: "3 > 1 doğrudur; not onu False yapar.",
          },
        ],
      },
    ],
    challenge: {
      title: "Sinema bileti",
      prompt: "Bilet 150 TL. 12 yaşından küçükler ve 65 yaş ve üstü yarı fiyat (75 TL) öder. Öğrenciler 100 TL öder. İndirimler birleşmez, kişiye en ucuz olan uygulanır.\n\nSonucu `Bilet: 75 TL` biçiminde yazdır.",
      starter: py`
        yas = 30
        ogrenci = True

      `,
      hint: "Önce yaş indirimine bak (en ucuzu o). Tutmazsa öğrenci mi diye bak. İkisi de değilse tam fiyat.",
      solution: py`
        yas = 30
        ogrenci = True

        if yas < 12 or yas >= 65:
            fiyat = 75
        elif ogrenci:
            fiyat = 100
        else:
            fiyat = 150
        print(f"Bilet: {fiyat} TL")
      `,
      tests: py`
        durumlar = [(8, False, 75), (8, True, 75), (30, False, 150), (30, True, 100),
                    (70, True, 75), (12, False, 150), (65, False, 75), (64, True, 100)]
        for y, o, f in durumlar:
            sonuc = yeniden_calistir(yas=y, ogrenci=o).strip()
            assert sonuc == f"Bilet: {f} TL", f"yas = {y}, ogrenci = {o} için 'Bilet: {f} TL' bekleniyordu, '{sonuc}' çıktı."
      `,
    },
  },

  /* ───────────────────────────── 3. TEKRAR ETMEK ───────────────────────────── */
  {
    id: "tekrar-etmek",
    title: "Tekrar Etmek",
    summary: "for, range, while, break ve continue.",
    lessons: [
      {
        id: "for-range",
        title: "for ve range",
        summary: "Bir işi belirli sayıda tekrarlamak",
        minutes: 8,
        steps: [
          {
            text: "`for`, bir dizideki her eleman için bloğu bir kez çalıştırır. Bir metin de karakterlerden oluşan bir dizidir.",
            code: py`
              for harf in "kod":
                  print(harf)
            `,
          },
          {
            text: "`range(5)` 0'dan 4'e kadar sayı üretir (5 dahil değil). `range(1, 6)` 1'den 5'e kadar. Üçüncü değer adım miktarıdır.",
            code: py`
              for i in range(5):
                  print(i)
              print("---")
              for i in range(1, 10, 2):
                  print(i)
            `,
          },
          {
            text: "Çok kullanılan bir kalıp: döngüden önce bir toplam değişkeni oluştur, her adımda üstüne ekle.",
            code: py`
              toplam = 0
              for sayi in range(1, 6):
                  toplam = toplam + sayi
              print("Toplam:", toplam)
            `,
          },
          {
            text: "`toplam += sayi`, `toplam = toplam + sayi` yazmanın kısa yoludur. `-=`, `*=` da aynı şekilde çalışır.",
            code: py`
              carpim = 1
              for sayi in range(1, 6):
                  carpim *= sayi
              print(carpim)
            `,
          },
        ],
        exercise: {
          prompt: "`sayi` değişkeninin çarpım tablosunu 1'den 10'a kadar yazdır. Her satır şöyle olmalı:\n\n`7 x 1 = 7`\n`7 x 2 = 14`\n…\n`7 x 10 = 70`",
          starter: py`
            sayi = 7

          `,
          hint: "`for i in range(1, 11):` ve içinde `print(f\"{sayi} x {i} = {sayi * i}\")`",
          solution: py`
            sayi = 7

            for i in range(1, 11):
                print(f"{sayi} x {i} = {sayi * i}")
          `,
          tests: py`
            def kontrol(cik, n):
                satirlar = [s.strip() for s in cik.strip().splitlines()]
                beklenen = [f"{n} x {i} = {n * i}" for i in range(1, 11)]
                assert len(satirlar) == 10, f"10 satır yazdırmalısın, senin kodun {len(satirlar)} satır yazdı."
                for b, s in zip(beklenen, satirlar):
                    assert s == b, f"'{b}' bekleniyordu, '{s}' çıktı."

            kontrol(cikti, sayi)
            kontrol(yeniden_calistir(sayi=3), 3)
          `,
        },
        quiz: [
          {
            q: "for i in range(3) döngüsü kaç kez çalışır?",
            options: ["2", "3", "4"],
            answer: 1,
            why: "range(3) → 0, 1, 2. Üç değer, üç tur.",
          },
          {
            q: "range(2, 8, 2) hangi sayıları üretir?",
            options: ["2 4 6", "2 4 6 8", "2 3 4 5 6 7"],
            answer: 0,
            why: "2'den başlar, ikişer artar, 8 dahil değildir.",
          },
          {
            q: "toplam = 0; for i in range(4): toplam += i → toplam kaç olur?",
            options: ["6", "10", "4"],
            answer: 0,
            why: "0 + 1 + 2 + 3 = 6",
          },
        ],
      },
      {
        id: "while",
        title: "while döngüsü",
        summary: "Koşul doğru olduğu sürece tekrar",
        minutes: 7,
        steps: [
          {
            text: "`while`, koşul doğru olduğu sürece bloğu tekrar eder. Kaç tur döneceğini önceden bilmediğinde kullanışlıdır.",
            code: py`
              sayac = 3
              while sayac > 0:
                  print(sayac)
                  sayac -= 1
              print("Başla!")
            `,
          },
          {
            text: "Döngünün içinde koşulu bir gün yanlış yapacak bir değişiklik olmalı. Olmazsa döngü hiç bitmez. Bu sitede 5 saniyeden uzun süren kod otomatik olarak durdurulur.",
            code: py`
              adim = 0
              while adim < 3:
                  print("adım", adim)
                  adim += 1  # bu satırı silersen döngü sonsuza kadar sürer
            `,
          },
          {
            text: "Gerçek bir soru: yıllık %10 faizle 1000 TL kaç yılda ikiye katlanır?",
            code: py`
              para = 1000
              yil = 0
              while para < 2000:
                  para = para * 1.1
                  yil += 1
              print(yil, "yıl sonra:", round(para))
            `,
          },
        ],
        exercise: {
          prompt: "`sayi` 1'den büyük olduğu sürece onu 2'ye tam böl (`//`). Kaç bölme yapıldığını `adim` değişkeninde say ve sonunda yazdır.\n\nÖrneğin 1000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1, yani 9 adım.",
          starter: py`
            sayi = 1000
            adim = 0

          `,
          hint: "`while sayi > 1:` bloğunun içinde iki iş var: `sayi //= 2` ve `adim += 1`.",
          solution: py`
            sayi = 1000
            adim = 0

            while sayi > 1:
                sayi //= 2
                adim += 1
            print(adim)
          `,
          tests: py`
            def beklenen_adim(n):
                a = 0
                while n > 1:
                    n //= 2
                    a += 1
                return a

            for n in [1000, 1, 64, 7]:
                sonuc = yeniden_calistir(sayi=n, adim=0).strip()
                assert sonuc.splitlines() and sonuc.splitlines()[-1].strip() == str(beklenen_adim(n)), (
                    f"sayi = {n} için {beklenen_adim(n)} yazmalı, senin çıktın: '{sonuc}'"
                )
          `,
        },
        quiz: [
          {
            q: "while False: bloğu kaç kez çalışır?",
            options: ["Hiç", "Bir kez", "Sonsuza kadar"],
            answer: 0,
            why: "Koşul en baştan yanlış olduğu için bloğa hiç girilmez.",
          },
          {
            q: "x = 10; while x > 0: x -= 3 → döngü bitince x kaçtır?",
            options: ["0", "-2", "1"],
            answer: 1,
            why: "10 → 7 → 4 → 1 → -2. 1 hâlâ 0'dan büyük olduğu için bir tur daha döner.",
          },
          {
            q: "Ne zaman for yerine while tercih edilir?",
            options: ["Tur sayısı önceden bilinmiyorsa", "Liste gezilecekse", "Hiçbir zaman"],
            answer: 0,
            why: "for bir dizinin üzerinden geçer; while bir koşul bozulana kadar devam eder.",
          },
        ],
      },
      {
        id: "break-continue",
        title: "break ve continue",
        summary: "Döngüyü durdurmak ve adım atlamak",
        minutes: 7,
        steps: [
          {
            text: "`break` döngüyü o anda bitirir. Aradığını bulduğunda daha fazla dönmeye gerek yoktur.",
            code: py`
              for sayi in range(1, 100):
                  if sayi * sayi > 50:
                      print("Karesi 50'yi geçen ilk sayı:", sayi)
                      break
            `,
          },
          {
            text: "`continue` o turun geri kalanını atlar ve bir sonraki tura geçer.",
            code: py`
              for sayi in range(1, 11):
                  if sayi % 3 == 0:
                      continue
                  print(sayi)
            `,
          },
          {
            text: "`while True` ile `break` birlikte kullanılınca döngünün ne zaman biteceğine içeriden karar verilir.",
            code: py`
              deneme = 0
              while True:
                  deneme += 1
                  if deneme == 4:
                      print(f"{deneme}. denemede çıkıldı")
                      break
            `,
          },
        ],
        exercise: {
          prompt: "`metin` içindeki karakterleri sırayla gez. Sesli harfleri (`aeıioöuü`) atla (`continue`), `.` karakterine gelince dur (`break`). Kalan karakterleri `sonuc` adlı bir metinde topla ve en sonda yazdır.\n\nVerilen metin için çıktı `kdlmk ğlncl` olmalı.",
          starter: py`
            metin = "kodlamak eğlenceli. bu kısım yazılmamalı"
            sonuc = ""

          `,
          hint: "Döngüde önce `.` kontrolü yap ve `break`; sonra `if harf in \"aeıioöuü\": continue`; en sonda `sonuc += harf`.",
          solution: py`
            metin = "kodlamak eğlenceli. bu kısım yazılmamalı"
            sonuc = ""

            for harf in metin:
                if harf == ".":
                    break
                if harf in "aeıioöuü":
                    continue
                sonuc += harf
            print(sonuc)
          `,
          tests: py`
            def beklenen(m):
                s = ""
                for h in m:
                    if h == ".":
                        break
                    if h in "aeıioöuü":
                        continue
                    s += h
                return s

            assert cikti.strip() == beklenen(metin).strip(), f"Beklenen: '{beklenen(metin).strip()}'\nSenin çıktın: '{cikti.strip()}'"
            ikinci = "merhaba dünya. gizli"
            sonuc2 = yeniden_calistir(metin=ikinci, sonuc="").strip()
            assert sonuc2 == beklenen(ikinci).strip(), f"metin = '{ikinci}' için '{beklenen(ikinci).strip()}' bekleniyordu, '{sonuc2}' çıktı."
            assert "break" in kod and "continue" in kod, "Bu alıştırmada break ve continue kullanmalısın."
          `,
        },
        quiz: [
          {
            q: "break ne yapar?",
            options: ["Bir turu atlar", "Döngüyü tamamen bitirir", "Programı kapatır"],
            answer: 1,
            why: "break içinde bulunduğu döngüden çıkar; program döngüden sonraki satırdan devam eder.",
          },
          {
            q: "for i in range(5): if i == 2: continue; print(i) → çıktı?",
            options: ["0 1 3 4", "0 1", "0 1 2 3 4"],
            answer: 0,
            why: "i == 2 olduğunda print atlanır, döngü devam eder.",
          },
          {
            q: "while True döngüsü nasıl biter?",
            options: ["Kendiliğinden biter", "İçeride bir break ile", "Bitmez, hata verir"],
            answer: 1,
            why: "Koşul hep doğru olduğu için çıkışı break sağlar.",
          },
        ],
      },
    ],
    challenge: {
      title: "FizzBuzz",
      prompt: "Programcıların klasik sorusu. 1'den `son`'a kadar (dahil) her sayı için bir satır yazdır:\n\n• 3'e ve 5'e bölünüyorsa `FizzBuzz`\n• Sadece 3'e bölünüyorsa `Fizz`\n• Sadece 5'e bölünüyorsa `Buzz`\n• Hiçbiri değilse sayının kendisi",
      starter: py`
        son = 20

      `,
      hint: "Önce hem 3'e hem 5'e bölünmeyi kontrol et; sıra yanlış olursa 15 için sadece 'Fizz' yazar.",
      solution: py`
        son = 20

        for i in range(1, son + 1):
            if i % 15 == 0:
                print("FizzBuzz")
            elif i % 3 == 0:
                print("Fizz")
            elif i % 5 == 0:
                print("Buzz")
            else:
                print(i)
      `,
      tests: py`
        def beklenen(n):
            out = []
            for i in range(1, n + 1):
                out.append("FizzBuzz" if i % 15 == 0 else "Fizz" if i % 3 == 0 else "Buzz" if i % 5 == 0 else str(i))
            return out

        for n in [son, 15, 31]:
            satirlar = [s.strip() for s in yeniden_calistir(son=n).strip().splitlines()]
            b = beklenen(n)
            assert len(satirlar) == n, f"son = {n} için {n} satır bekleniyordu, {len(satirlar)} satır çıktı."
            for i, (x, y) in enumerate(zip(b, satirlar), start=1):
                assert x == y, f"{i}. satırda '{x}' bekleniyordu, '{y}' çıktı."
      `,
    },
  },

  /* ───────────────────────────── 4. VERİ YAPILARI ───────────────────────────── */
  {
    id: "veri-yapilari",
    title: "Veri Yapıları",
    summary: "Listeler, sözlükler, tuple, set ve liste üreteçleri.",
    lessons: [
      {
        id: "listeler",
        title: "Listeler",
        summary: "Birden çok değeri sırayla tutmak",
        minutes: 8,
        steps: [
          {
            text: "Liste, birden çok değeri sırayla tutar. Köşeli parantezle yazılır, elemanlar virgülle ayrılır.",
            code: py`
              meyveler = ["elma", "armut", "muz"]
              print(meyveler)
              print(len(meyveler))
            `,
          },
          {
            text: "Elemanlara index ile ulaşılır; ilk eleman 0'dır. Negatif index sondan sayar: `-1` son eleman.",
            code: py`
              meyveler = ["elma", "armut", "muz"]
              print(meyveler[0])
              print(meyveler[-1])
            `,
          },
          {
            text: "Listeler değiştirilebilir: `append` sona ekler, `remove` değeri siler, index ile atama bir elemanı değiştirir.",
            code: py`
              liste = ["elma"]
              liste.append("kivi")
              liste[0] = "çilek"
              print(liste)
              liste.remove("kivi")
              print(liste)
            `,
          },
          {
            text: "`for` ile liste gezilir. `sum`, `max`, `min` hazır fonksiyonları sayı listelerinde çok işe yarar.",
            code: py`
              notlar = [70, 85, 90, 55]
              for n in notlar:
                  print(n)
              print("Ortalama:", sum(notlar) / len(notlar))
              print("En yüksek:", max(notlar))
            `,
          },
        ],
        exercise: {
          prompt: "`notlar` listesinde 50 ve üstü olanları yeni bir `gecenler` listesine ekle ve `gecenler` listesini yazdır.",
          starter: py`
            notlar = [45, 78, 50, 92, 33, 61]
            gecenler = []

          `,
          hint: "Listeyi `for` ile gez; `if n >= 50:` ise `gecenler.append(n)`.",
          solution: py`
            notlar = [45, 78, 50, 92, 33, 61]
            gecenler = []

            for n in notlar:
                if n >= 50:
                    gecenler.append(n)
            print(gecenler)
          `,
          tests: py`
            assert gecenler == [n for n in notlar if n >= 50], f"gecenler {[n for n in notlar if n >= 50]} olmalı, seninki {gecenler}."
            yeni = yeniden_calistir(notlar=[10, 50, 49, 100], gecenler=[]).strip()
            assert yeni == "[50, 100]", f"notlar = [10, 50, 49, 100] için [50, 100] bekleniyordu, '{yeni}' çıktı."
          `,
        },
        quiz: [
          {
            q: "[3, 6, 9][1] kaçtır?",
            options: ["3", "6", "9"],
            answer: 1,
            why: "Index 0'dan başlar: 0 → 3, 1 → 6.",
          },
          {
            q: "liste[-1] neyi verir?",
            options: ["İlk elemanı", "Son elemanı", "Hata"],
            answer: 1,
            why: "Negatif index sondan sayar.",
          },
          {
            q: "append ne yapar?",
            options: ["Başa ekler", "Sona ekler", "Listeyi sıralar"],
            answer: 1,
            why: "append yeni elemanı listenin sonuna ekler.",
          },
        ],
      },
      {
        id: "dilimleme",
        title: "Dilimleme ve sıralama",
        summary: "Parça almak, ters çevirmek, sıralamak",
        minutes: 7,
        steps: [
          {
            text: "`liste[bas:bit]` bir dilim verir. Başlangıç dahil, bitiş **dahil değil**. Boş bırakılan taraf \"en baştan\" ya da \"sona kadar\" demektir.",
            code: py`
              sayilar = [10, 20, 30, 40, 50]
              print(sayilar[1:4])
              print(sayilar[:2])
              print(sayilar[3:])
            `,
          },
          {
            text: "Aynı dilimleme metinlerde de çalışır. `[::-1]` diziyi ters çevirir.",
            code: py`
              kelime = "python"
              print(kelime[:3])
              print(kelime[::-1])
            `,
          },
          {
            text: "`sorted()` sıralanmış **yeni** bir liste döndürür, asıl liste değişmez. `liste.sort()` ise listenin kendisini sıralar.",
            code: py`
              puanlar = [42, 7, 19, 88]
              print(sorted(puanlar))
              print(sorted(puanlar, reverse=True))
              print(puanlar)
              puanlar.sort()
              print(puanlar)
            `,
          },
          {
            text: "`in` bir elemanın listede olup olmadığını söyler, `index()` yerini verir.",
            code: py`
              renkler = ["kırmızı", "mavi", "yeşil"]
              print("mavi" in renkler)
              print(renkler.index("yeşil"))
            `,
          },
        ],
        exercise: {
          prompt: "`kelime` tersten okunduğunda da aynıysa `Palindrom`, değilse `Palindrom değil` yazdır. Büyük-küçük harf fark etmesin (`Kayak` bir palindromdur).",
          starter: py`
            kelime = "Kayak"

          `,
          hint: "Önce `k = kelime.lower()`, sonra `k == k[::-1]` karşılaştırması.",
          solution: py`
            kelime = "Kayak"

            k = kelime.lower()
            if k == k[::-1]:
                print("Palindrom")
            else:
                print("Palindrom değil")
          `,
          tests: py`
            for k in ["Kayak", "python", "Radar", "kek", "kod", "Ab"]:
                beklenen = "Palindrom" if k.lower() == k.lower()[::-1] else "Palindrom değil"
                sonuc = yeniden_calistir(kelime=k).strip()
                assert sonuc == beklenen, f"kelime = '{k}' için '{beklenen}' bekleniyordu, '{sonuc}' çıktı."
          `,
        },
        quiz: [
          {
            q: "[1, 2, 3, 4][1:3] nedir?",
            options: ["[1, 2, 3]", "[2, 3]", "[2, 3, 4]"],
            answer: 1,
            why: "Index 1 dahil, index 3 dahil değil.",
          },
          {
            q: '"merhaba"[::-1] nedir?',
            options: ["merhaba", "abahrem", "m"],
            answer: 1,
            why: "Adım -1 olunca dizi sondan başa okunur.",
          },
          {
            q: "sorted(liste) ile liste.sort() arasındaki fark nedir?",
            options: ["Fark yok", "sorted yeni liste döndürür, sort asıl listeyi değiştirir", "sort yeni liste döndürür"],
            answer: 1,
            why: "sorted asıl listeye dokunmaz; sort listeyi yerinde sıralar ve None döndürür.",
          },
        ],
      },
      {
        id: "sozlukler",
        title: "Sözlükler",
        summary: "Değerleri anahtarla saklamak",
        minutes: 8,
        steps: [
          {
            text: "Sözlük (`dict`) değerleri sıra numarasıyla değil, bir anahtarla (isimle) tutar. Süslü parantezle, `anahtar: değer` biçiminde yazılır.",
            code: py`
              ogrenci = {"ad": "Ece", "yas": 21, "bolum": "Yazılım"}
              print(ogrenci["ad"])
              print(ogrenci)
            `,
          },
          {
            text: "Atama yaparak yeni anahtar ekler ya da var olanı değiştirirsin. Olmayan bir anahtarı okumak hata verir; `get()` ise hata yerine varsayılan bir değer döndürür.",
            code: py`
              stok = {"elma": 10}
              stok["armut"] = 4
              stok["elma"] = 8
              print(stok)
              print(stok.get("muz", 0))
            `,
          },
          {
            text: "`items()` anahtarı ve değeri birlikte verir; sözlüğü gezmenin en okunur yolu budur.",
            code: py`
              fiyatlar = {"çay": 15, "kahve": 60, "su": 10}
              for urun, fiyat in fiyatlar.items():
                  print(f"{urun}: {fiyat} TL")
            `,
          },
          {
            text: "Sözlükle sayma yapmak çok yaygındır. `split()` metni boşluklardan bölüp kelime listesi yapar.",
            code: py`
              metin = "elma armut elma muz elma"
              sayac = {}
              for kelime in metin.split():
                  sayac[kelime] = sayac.get(kelime, 0) + 1
              print(sayac)
            `,
          },
        ],
        exercise: {
          prompt: "`metin` içindeki her harfin kaç kez geçtiğini `harfler` sözlüğünde say ve yazdır. Boşlukları sayma.",
          starter: py`
            metin = "ada ve deniz"
            harfler = {}

          `,
          hint: "Her karakter için: boşluksa `continue`, değilse `harfler[h] = harfler.get(h, 0) + 1`.",
          solution: py`
            metin = "ada ve deniz"
            harfler = {}

            for h in metin:
                if h == " ":
                    continue
                harfler[h] = harfler.get(h, 0) + 1
            print(harfler)
          `,
          tests: py`
            beklenen = {}
            for h in metin:
                if h != " ":
                    beklenen[h] = beklenen.get(h, 0) + 1
            assert isinstance(harfler, dict), "harfler bir sözlük olmalı."
            assert " " not in harfler, "Boşlukları saymamalısın."
            assert harfler == beklenen, f"Beklenen: {beklenen}\nSenin sonucun: {harfler}"
          `,
        },
        quiz: [
          {
            q: 'd = {"a": 1} iken d["b"] ne olur?',
            options: ["None döner", "KeyError verir", "0 döner"],
            answer: 1,
            why: "Olmayan anahtarı köşeli parantezle okumak hata verir.",
          },
          {
            q: 'd = {"a": 1} iken d.get("b", 0) ne döner?',
            options: ["0", "None", "KeyError"],
            answer: 0,
            why: "get anahtar yoksa verdiğin varsayılanı döndürür.",
          },
          {
            q: "items() ne verir?",
            options: ["Sadece anahtarları", "Sadece değerleri", "Anahtar-değer çiftlerini"],
            answer: 2,
            why: "keys() anahtarları, values() değerleri, items() ikisini birlikte verir.",
          },
        ],
      },
      {
        id: "tuple-set",
        title: "Tuple, set ve liste üreteçleri",
        summary: "Değişmeyen diziler, tekrarsız kümeler, tek satırlık listeler",
        minutes: 9,
        steps: [
          {
            text: "Tuple listeye benzer ama değiştirilemez. Normal parantezle yazılır. Bir tuple'ı birden çok değişkene açabilirsin.",
            code: py`
              konum = (41.0, 29.0)
              enlem, boylam = konum
              print(enlem)
              print(boylam)
            `,
          },
          {
            text: "Set (küme) tekrar eden elemanları tutmaz ve sırası yoktur. Bir listedeki benzersiz değerleri bulmanın en kısa yolu budur.",
            code: py`
              ziyaretciler = ["ali", "ece", "ali", "can", "ece"]
              benzersiz = set(ziyaretciler)
              print(len(benzersiz))
              print(sorted(benzersiz))
            `,
          },
          {
            text: "Kümelerde kesişim `&`, birleşim `|` ile alınır.",
            code: py`
              a = {"python", "sql", "git"}
              b = {"git", "docker", "python"}
              print(sorted(a & b))
              print(sorted(a | b))
            `,
          },
          {
            text: "**Liste üreteci**, bir döngüyle liste kurmayı tek satırda yazar: `[ifade for eleman in dizi if koşul]`.",
            code: py`
              kareler = [n * n for n in range(1, 6)]
              print(kareler)
              ciftler = [n for n in range(10) if n % 2 == 0]
              print(ciftler)
            `,
          },
        ],
        exercise: {
          prompt: "Liste üreteci kullanarak, `kelimeler` listesindeki 4 harften uzun kelimelerin büyük harfli halini `uzunlar` listesine al ve yazdır.",
          starter: py`
            kelimeler = ["kod", "python", "veri", "fonksiyon", "if", "liste"]

          `,
          hint: "`uzunlar = [k.upper() for k in kelimeler if len(k) > 4]`",
          solution: py`
            kelimeler = ["kod", "python", "veri", "fonksiyon", "if", "liste"]

            uzunlar = [k.upper() for k in kelimeler if len(k) > 4]
            print(uzunlar)
          `,
          tests: py`
            beklenen = [k.upper() for k in kelimeler if len(k) > 4]
            assert "uzunlar" in globals(), "uzunlar adında bir liste bulamadım."
            assert uzunlar == beklenen, f"Beklenen: {beklenen}\nSeninki: {uzunlar}"
            assert " for " in kod and "[" in kod, "Bu alıştırmada liste üreteci kullanmalısın."
          `,
        },
        quiz: [
          {
            q: "t = (1, 2); t[0] = 5 ne olur?",
            options: ["t (5, 2) olur", "TypeError verir", "Yeni tuple oluşur"],
            answer: 1,
            why: "Tuple değiştirilemez; elemanına atama yapılamaz.",
          },
          {
            q: "len(set([1, 1, 2, 2, 3])) kaçtır?",
            options: ["5", "3", "2"],
            answer: 1,
            why: "Küme tekrarları atar: {1, 2, 3}.",
          },
          {
            q: "[x * 2 for x in range(3)] nedir?",
            options: ["[0, 2, 4]", "[2, 4, 6]", "[0, 1, 2]"],
            answer: 0,
            why: "range(3) → 0, 1, 2; her biri 2 ile çarpılır.",
          },
        ],
      },
    ],
    challenge: {
      title: "Sınıf raporu",
      prompt: "Her öğrencinin not ortalamasını hesapla ve sözlükteki sırayla `Ali: 75.0` biçiminde yazdır. En sonda ortalaması en yüksek öğrenciyi `Birinci: Ece` biçiminde yazdır.",
      starter: py`
        ogrenciler = {
            "Ali": [70, 80],
            "Ece": [95, 90],
            "Can": [40, 55],
        }

      `,
      hint: "`items()` ile gez, ortalamayı `sum(notlar) / len(notlar)` ile al. En yüksek ortalamayı ve sahibini iki ayrı değişkende takip et.",
      solution: py`
        ogrenciler = {
            "Ali": [70, 80],
            "Ece": [95, 90],
            "Can": [40, 55],
        }

        birinci = None
        en_yuksek = -1
        for ad, notlar in ogrenciler.items():
            ortalama = sum(notlar) / len(notlar)
            print(f"{ad}: {ortalama}")
            if ortalama > en_yuksek:
                en_yuksek = ortalama
                birinci = ad
        print(f"Birinci: {birinci}")
      `,
      tests: py`
        def beklenen(d):
            satirlar = []
            for ad, n in d.items():
                satirlar.append(f"{ad}: {sum(n) / len(n)}")
            enb = max(d, key=lambda a: sum(d[a]) / len(d[a]))
            satirlar.append(f"Birinci: {enb}")
            return satirlar

        for d in [ogrenciler, {"Zeynep": [60, 60, 90], "Mert": [100], "Ayşe": [80, 81]}]:
            sonuc = [s.strip() for s in yeniden_calistir(ogrenciler=d).strip().splitlines()]
            b = beklenen(d)
            assert sonuc == b, "Beklenen:\n" + "\n".join(b) + "\n\nSenin çıktın:\n" + "\n".join(sonuc)
      `,
    },
  },

  /* ───────────────────────────── 5. FONKSİYONLAR ───────────────────────────── */
  {
    id: "fonksiyonlar",
    title: "Fonksiyonlar",
    summary: "Kodu isimlendirmek, parametreler, return ve kapsam.",
    lessons: [
      {
        id: "def-return",
        title: "Fonksiyon tanımlamak",
        summary: "def, parametre ve return",
        minutes: 8,
        steps: [
          {
            text: "Fonksiyon, bir işe isim verip istediğin kadar tekrar çağırmanı sağlar. `def` ile tanımlanır, adı ve parantezle çağrılır. Tanımlamak tek başına onu çalıştırmaz.",
            code: py`
              def selamla():
                  print("Merhaba!")
                  print("Hoş geldin.")

              selamla()
              selamla()
            `,
          },
          {
            text: "Parametreler fonksiyona dışarıdan bilgi verir.",
            code: py`
              def selamla(ad):
                  print(f"Merhaba {ad}!")

              selamla("Ece")
              selamla("Can")
            `,
          },
          {
            text: "`return` sonucu fonksiyonu çağıran yere geri verir. `print` sadece ekrana yazar; `return` edilen değeri ise değişkene atayabilir, hesapta kullanabilirsin.",
            code: py`
              def kare(sayi):
                  return sayi * sayi

              sonuc = kare(4) + kare(3)
              print(sonuc)
            `,
          },
          {
            text: "`return` çalıştığı anda fonksiyon biter. Hiç `return` yoksa fonksiyon `None` döndürür.",
            code: py`
              def mutlak(x):
                  if x < 0:
                      return -x
                  return x

              print(mutlak(-7))
              print(mutlak(3))
            `,
          },
        ],
        exercise: {
          prompt: "`fahrenheit(c)` fonksiyonunu yaz. Celsius değerini alıp Fahrenheit karşılığını **return** etsin.\n\nFormül: F = C × 9 / 5 + 32",
          starter: py`
            def fahrenheit(c):
                pass  # bu satırı sil ve kendi kodunu yaz


            print(fahrenheit(100))
          `,
          hint: "Fonksiyonun tek satırı yeter: `return c * 9 / 5 + 32`",
          solution: py`
            def fahrenheit(c):
                return c * 9 / 5 + 32


            print(fahrenheit(100))
          `,
          tests: py`
            assert "fahrenheit" in globals() and callable(fahrenheit), "fahrenheit adında bir fonksiyon bulamadım."
            for c, f in [(0, 32), (100, 212), (-40, -40), (37, 98.6)]:
                sonuc = fahrenheit(c)
                assert sonuc is not None, "Fonksiyon bir değer döndürmüyor; print yerine return kullan."
                assert abs(sonuc - f) < 1e-9, f"fahrenheit({c}) {f} olmalı, senin fonksiyonun {sonuc} döndürdü."
          `,
        },
        quiz: [
          {
            q: "def f(): print(5) tanımından sonra x = f(); print(x) çalışırsa ekranda ne görünür?",
            options: ["5, sonra None", "5, sonra 5", "Sadece 5"],
            answer: 0,
            why: "f() çağrılınca 5 yazar ama bir şey döndürmez; x None olur.",
          },
          {
            q: "Fonksiyonda return satırından sonraki satırlar çalışır mı?",
            options: ["Evet", "Hayır"],
            answer: 1,
            why: "return fonksiyonu o anda bitirir.",
          },
          {
            q: "selamla adlı bir fonksiyon nasıl çağrılır?",
            options: ["def selamla", "selamla()", "call selamla"],
            answer: 1,
            why: "Adı ve parantez: selamla()",
          },
        ],
      },
      {
        id: "parametreler",
        title: "Parametreler ve varsayılanlar",
        summary: "Birden çok parametre, isimli argüman, varsayılan değer",
        minutes: 7,
        steps: [
          {
            text: "Birden çok parametre virgülle ayrılır. Değerler sırayla eşleştiği için sıra önemlidir.",
            code: py`
              def bol(a, b):
                  return a / b

              print(bol(10, 2))
              print(bol(2, 10))
            `,
          },
          {
            text: "Argümanı parametrenin adıyla verirsen sıra önemli olmaz. Bu, çağrıyı okuyan kişi için de daha açıktır.",
            code: py`
              def bol(a, b):
                  return a / b

              print(bol(b=2, a=10))
            `,
          },
          {
            text: "Parametreye varsayılan değer verebilirsin. Çağırırken o parametre verilmezse varsayılan kullanılır.",
            code: py`
              def selamla(ad, selam="Merhaba"):
                  return f"{selam}, {ad}!"

              print(selamla("Ece"))
              print(selamla("Can", "Günaydın"))
            `,
          },
          {
            text: "Bir fonksiyon virgülle birden çok değer döndürebilir; bunlar tuple olarak gelir ve ayrı değişkenlere açılabilir.",
            code: py`
              def en_kucuk_en_buyuk(liste):
                  return min(liste), max(liste)

              kucuk, buyuk = en_kucuk_en_buyuk([4, 9, 1, 7])
              print(kucuk, buyuk)
            `,
          },
        ],
        exercise: {
          prompt: "`indirimli(fiyat, oran=10)` fonksiyonunu yaz. `oran` yüzde olarak verilir ve varsayılanı 10'dur. İndirimli fiyatı `round(..., 2)` ile yuvarlayıp döndür.\n\n`indirimli(200)` → `180.0`, `indirimli(200, 25)` → `150.0`",
          starter: py`
            def indirimli(fiyat, oran=10):
                pass


            print(indirimli(200))
            print(indirimli(200, 25))
          `,
          hint: "İndirim tutarı `fiyat * oran / 100`. Bunu fiyattan çıkar ve yuvarla.",
          solution: py`
            def indirimli(fiyat, oran=10):
                return round(fiyat - fiyat * oran / 100, 2)


            print(indirimli(200))
            print(indirimli(200, 25))
          `,
          tests: py`
            assert callable(globals().get("indirimli")), "indirimli adında bir fonksiyon bulamadım."
            durumlar = [((200,), 180.0), ((200, 25), 150.0), ((99.9, 50), 49.95), ((80, 0), 80.0)]
            for argumanlar, beklenen in durumlar:
                sonuc = indirimli(*argumanlar)
                assert sonuc is not None, "Fonksiyon bir değer döndürmüyor; return kullan."
                assert abs(sonuc - beklenen) < 1e-9, f"indirimli{argumanlar} {beklenen} olmalı, senin fonksiyonun {sonuc} döndürdü."
            assert indirimli(fiyat=50, oran=20) == 40.0, "İsimli argümanlarla çağrıldığında da çalışmalı."
          `,
        },
        quiz: [
          {
            q: "def f(a, b=3): return a * b → f(2) kaçtır?",
            options: ["2", "5", "6"],
            answer: 2,
            why: "b verilmediği için varsayılan 3 kullanılır: 2 * 3.",
          },
          {
            q: "Aynı fonksiyon için f(2, 5) kaçtır?",
            options: ["6", "10", "7"],
            answer: 1,
            why: "Verilen değer varsayılanın yerine geçer: 2 * 5.",
          },
          {
            q: "def f(a, b) tanımlıyken f(1) çağrılırsa ne olur?",
            options: ["b None olur", "TypeError verir", "b 0 olur"],
            answer: 1,
            why: "Varsayılanı olmayan parametreler zorunludur.",
          },
        ],
      },
      {
        id: "kapsam",
        title: "Kapsam ve fonksiyonları birleştirmek",
        summary: "Yerel değişkenler ve küçük fonksiyonlarla büyük iş",
        minutes: 8,
        steps: [
          {
            text: "Fonksiyonun içinde oluşturulan değişken yalnızca o fonksiyonun içinde yaşar; buna **yerel** değişken denir. Fonksiyon bitince silinir.",
            code: py`
              def hesapla():
                  ara_sonuc = 42
                  return ara_sonuc

              print(hesapla())
              print(ara_sonuc)  # bu satır NameError verir
            `,
          },
          {
            text: "Fonksiyon dışarıdaki bir değişkeni okuyabilir, ama ihtiyaç duyduğu değeri parametre olarak almak daha temizdir: fonksiyon neye bağlı olduğunu açıkça söyler ve test etmesi kolaylaşır.",
            code: py`
              kdv_orani = 0.20

              def kdvli(fiyat, oran):
                  return fiyat * (1 + oran)

              print(kdvli(100, kdv_orani))
            `,
          },
          {
            text: "Küçük ve tek işi olan fonksiyonlar birbirini çağırarak büyük bir problemi çözer. Her biri ayrı ayrı okunur ve denenir.",
            code: py`
              def ortalama(liste):
                  return sum(liste) / len(liste)

              def harf_notu(puan):
                  if puan >= 85:
                      return "A"
                  if puan >= 70:
                      return "B"
                  if puan >= 50:
                      return "C"
                  return "F"

              notlar = [80, 92, 75]
              print(harf_notu(ortalama(notlar)))
            `,
          },
        ],
        exercise: {
          prompt: "İki fonksiyon yaz:\n\n• `asal_mi(n)`: n asal sayıysa `True`, değilse `False` döndürsün.\n• `asallar(limit)`: 2'den `limit`'e kadar (dahil) olan asal sayıların listesini döndürsün. Bunu yaparken `asal_mi` fonksiyonunu kullan.",
          starter: py`
            def asal_mi(n):
                pass


            def asallar(limit):
                pass


            print(asallar(20))
          `,
          hint: "1 ve altı asal değildir. 2'den n'e kadar (n hariç) bir bölen bulursan asal değildir. `asallar` içinde liste üreteci kullanabilirsin.",
          solution: py`
            def asal_mi(n):
                if n < 2:
                    return False
                for bolen in range(2, n):
                    if n % bolen == 0:
                        return False
                return True


            def asallar(limit):
                return [n for n in range(2, limit + 1) if asal_mi(n)]


            print(asallar(20))
          `,
          tests: py`
            for n, b in [(0, False), (1, False), (2, True), (9, False), (13, True), (97, True), (100, False)]:
                assert asal_mi(n) is b, f"asal_mi({n}) {b} olmalı, senin fonksiyonun {asal_mi(n)} döndürdü."
            assert asallar(20) == [2, 3, 5, 7, 11, 13, 17, 19], f"asallar(20) yanlış: {asallar(20)}"
            assert asallar(2) == [2], f"asallar(2) [2] olmalı, seninki {asallar(2)}. limit dahil mi?"
            assert "asal_mi(" in kod.split("def asallar")[-1], "asallar fonksiyonunun içinde asal_mi'yi kullan."
          `,
        },
        quiz: [
          {
            q: "Fonksiyon içinde tanımlanan bir değişkene fonksiyon dışından ulaşılırsa ne olur?",
            options: ["Son değeri okunur", "NameError verir", "None döner"],
            answer: 1,
            why: "Yerel değişkenler fonksiyon bitince yok olur.",
          },
          {
            q: "Bir değeri global değişkenden okumak yerine parametreyle almak neden daha iyidir?",
            options: ["Kod daha hızlı çalışır", "Fonksiyonun neye bağlı olduğu açık olur ve test etmek kolaylaşır", "Python bunu zorunlu tutar"],
            answer: 1,
            why: "Girdi parametrede görünürse fonksiyon tek başına anlaşılır ve farklı değerlerle denenebilir.",
          },
          {
            q: "harf_notu(ortalama(notlar)) satırında önce hangisi çalışır?",
            options: ["harf_notu", "ortalama"],
            answer: 1,
            why: "İçteki çağrı önce çalışır, sonucu dıştakine argüman olur.",
          },
        ],
      },
    ],
    challenge: {
      title: "Şifre gücü",
      prompt: "`sifre_gucu(sifre)` fonksiyonunu yaz. Üç kural var:\n\n• En az 8 karakter\n• En az bir rakam\n• En az bir büyük harf\n\nÜç kural da sağlanıyorsa `Güçlü`, ikisi sağlanıyorsa `Orta`, daha azı sağlanıyorsa `Zayıf` döndürsün.",
      starter: py`
        def sifre_gucu(sifre):
            pass


        print(sifre_gucu("kedi"))
        print(sifre_gucu("Kedi2024"))
      `,
      hint: "Bir `puan` değişkeni tut. Rakam için `any(k.isdigit() for k in sifre)`, büyük harf için `any(k.isupper() for k in sifre)` kullanabilirsin.",
      solution: py`
        def sifre_gucu(sifre):
            puan = 0
            if len(sifre) >= 8:
                puan += 1
            if any(k.isdigit() for k in sifre):
                puan += 1
            if any(k.isupper() for k in sifre):
                puan += 1

            if puan == 3:
                return "Güçlü"
            if puan == 2:
                return "Orta"
            return "Zayıf"


        print(sifre_gucu("kedi"))
        print(sifre_gucu("Kedi2024"))
      `,
      tests: py`
        assert callable(globals().get("sifre_gucu")), "sifre_gucu adında bir fonksiyon bulamadım."
        durumlar = [("kedi", "Zayıf"), ("kediler1", "Orta"), ("Kedi2024", "Güçlü"), ("KEDİ", "Zayıf"),
                    ("K1", "Orta"), ("uzunbirsifre", "Zayıf"), ("UzunBirSifre", "Orta"), ("", "Zayıf")]
        for s, b in durumlar:
            sonuc = sifre_gucu(s)
            assert sonuc == b, f"sifre_gucu('{s}') '{b}' döndürmeli, senin fonksiyonun '{sonuc}' döndürdü."
      `,
    },
  },

  /* ───────────────────────────── 6. BİR ADIM ÖTE ───────────────────────────── */
  {
    id: "bir-adim-ote",
    title: "Bir Adım Öte",
    summary: "Hatalarla başa çıkmak, sınıflar ve modüller.",
    lessons: [
      {
        id: "hatalar",
        title: "Hatalarla başa çıkmak",
        summary: "Hata mesajı okumak, try ve except",
        minutes: 8,
        steps: [
          {
            text: "Hata mesajları düşman değil, ipucudur. Mesaj hatanın türünü (`IndexError`), nedenini ve hangi satırda olduğunu söyler. Bu kodu çalıştır ve mesajı oku.",
            code: py`
              sayilar = [1, 2, 3]
              print(sayilar[5])
            `,
          },
          {
            text: "`try` bloğundaki kod hata verirse program çökmez; `except` bloğu çalışır.",
            code: py`
              metin = "kırk iki"
              try:
                  sayi = int(metin)
                  print(sayi * 2)
              except ValueError:
                  print("Bu bir sayı değil:", metin)
            `,
          },
          {
            text: "Hangi hatayı beklediğini yaz. Her hatayı körü körüne yakalamak, gerçekten düzeltmen gereken hataları da saklar.",
            code: py`
              def bol(a, b):
                  try:
                      return a / b
                  except ZeroDivisionError:
                      return None

              print(bol(10, 2))
              print(bol(5, 0))
            `,
          },
          {
            text: "Bir şey yanlış gittiğinde kendi hatanı `raise` ile fırlatabilirsin. `as` ile hata nesnesine ulaşıp mesajını okursun.",
            code: py`
              def yas_kaydet(yas):
                  if yas < 0:
                      raise ValueError("Yaş negatif olamaz")
                  return yas

              try:
                  yas_kaydet(-3)
              except ValueError as hata:
                  print("Hata:", hata)
            `,
          },
        ],
        exercise: {
          prompt: "`sayiya_cevir(metin)` fonksiyonunu yaz. Metni tam sayıya çevirip döndürsün; çevrilemiyorsa `None` döndürsün.\n\n`sayiya_cevir(\"42\")` → `42`, `sayiya_cevir(\"abc\")` → `None`",
          starter: py`
            def sayiya_cevir(metin):
                pass


            print(sayiya_cevir("42"))
            print(sayiya_cevir("abc"))
          `,
          hint: "`int(metin)` başarısız olduğunda `ValueError` fırlatır. Onu yakala.",
          solution: py`
            def sayiya_cevir(metin):
                try:
                    return int(metin)
                except ValueError:
                    return None


            print(sayiya_cevir("42"))
            print(sayiya_cevir("abc"))
          `,
          tests: py`
            for m, b in [("42", 42), ("-7", -7), ("abc", None), ("3.5", None), ("", None), (" 12 ", 12)]:
                sonuc = sayiya_cevir(m)
                assert sonuc == b, f"sayiya_cevir({m!r}) {b!r} döndürmeli, senin fonksiyonun {sonuc!r} döndürdü."
            assert "except:" not in kod.replace(" ", ""), "Hatanın türünü belirt: except ValueError:"
          `,
        },
        quiz: [
          {
            q: 'int("abc") hangi hatayı verir?',
            options: ["TypeError", "ValueError", "NameError"],
            answer: 1,
            why: "Tür doğru (metin) ama değer sayıya çevrilemiyor: ValueError.",
          },
          {
            q: "1 / 0 hangi hatayı verir?",
            options: ["ZeroDivisionError", "ValueError", "Hata vermez, 0 döner"],
            answer: 0,
            why: "Sıfıra bölme tanımsızdır.",
          },
          {
            q: "Her yere boş except: yazmak neden kötüdür?",
            options: ["Kod yavaşlar", "Beklenmeyen hataları da gizler", "Python izin vermez"],
            answer: 1,
            why: "Yazım hatası gibi gerçek sorunlar da sessizce yutulur ve bulunması zorlaşır.",
          },
        ],
      },
      {
        id: "siniflar",
        title: "Sınıflar ve nesneler",
        summary: "class, __init__, self ve metotlar",
        minutes: 9,
        steps: [
          {
            text: "Sınıf bir kalıptır; ondan oluşturulan her **nesne** kendi verisini taşır. `__init__` nesne oluşturulurken çalışır. `self`, o anda üzerinde çalışılan nesnenin kendisidir.",
            code: py`
              class Kopek:
                  def __init__(self, ad, yas):
                      self.ad = ad
                      self.yas = yas

              k1 = Kopek("Karabaş", 3)
              k2 = Kopek("Pamuk", 5)
              print(k1.ad, k1.yas)
              print(k2.ad, k2.yas)
            `,
          },
          {
            text: "Metotlar sınıfın içindeki fonksiyonlardır. İlk parametreleri her zaman `self`'tir; çağırırken onu sen vermezsin.",
            code: py`
              class Kopek:
                  def __init__(self, ad):
                      self.ad = ad

                  def havla(self):
                      return f"{self.ad}: Hav!"

              print(Kopek("Karabaş").havla())
            `,
          },
          {
            text: "Metotlar nesnenin durumunu değiştirebilir. Her nesnenin durumu ayrıdır.",
            code: py`
              class Hesap:
                  def __init__(self, sahip):
                      self.sahip = sahip
                      self.bakiye = 0

                  def yatir(self, miktar):
                      self.bakiye += miktar

                  def cek(self, miktar):
                      if miktar > self.bakiye:
                          return False
                      self.bakiye -= miktar
                      return True

              h = Hesap("Ece")
              h.yatir(500)
              print(h.cek(800))
              print(h.cek(200))
              print(h.bakiye)
            `,
          },
        ],
        exercise: {
          prompt: "`Sayac` sınıfını yaz:\n\n• `deger` niteliği 0'dan başlasın\n• `arttir()` değeri 1 artırsın\n• `sifirla()` değeri 0 yapsın",
          starter: py`
            class Sayac:
                pass


            s = Sayac()
            s.arttir()
            s.arttir()
            print(s.deger)
          `,
          hint: "`__init__` içinde `self.deger = 0`. `arttir` içinde `self.deger += 1`.",
          solution: py`
            class Sayac:
                def __init__(self):
                    self.deger = 0

                def arttir(self):
                    self.deger += 1

                def sifirla(self):
                    self.deger = 0


            s = Sayac()
            s.arttir()
            s.arttir()
            print(s.deger)
          `,
          tests: py`
            a = Sayac()
            assert getattr(a, "deger", None) == 0, "Yeni bir Sayac'ın deger niteliği 0 olmalı."
            for _ in range(5):
                a.arttir()
            assert a.deger == 5, f"5 kez arttir() sonrası deger 5 olmalı, seninki {a.deger}."
            b = Sayac()
            b.arttir()
            assert a.deger == 5 and b.deger == 1, "Her sayacın kendi değeri olmalı."
            a.sifirla()
            assert a.deger == 0, "sifirla() sonrası deger 0 olmalı."
          `,
        },
        quiz: [
          {
            q: "self neyi temsil eder?",
            options: ["Sınıfın kendisini", "Metodun çağrıldığı nesneyi", "Python'u"],
            answer: 1,
            why: "h.yatir(500) çağrıldığında self, h nesnesidir.",
          },
          {
            q: "__init__ ne zaman çalışır?",
            options: ["Sınıf tanımlanınca", "Nesne oluşturulurken", "Program biterken"],
            answer: 1,
            why: "Hesap(\"Ece\") yazıldığı anda __init__ çalışır.",
          },
          {
            q: "Aynı sınıftan iki nesne self.bakiye değerini paylaşır mı?",
            options: ["Evet", "Hayır, her nesnenin kendi değeri vardır"],
            answer: 1,
            why: "self.bakiye o nesneye ait bir niteliktir.",
          },
        ],
      },
      {
        id: "moduller",
        title: "Modüller",
        summary: "import, math, random ve datetime",
        minutes: 7,
        steps: [
          {
            text: "Python'un içinde hazır gelen kütüphaneler (modüller) vardır. `import` ile projeye eklenir, `modul.isim` ile kullanılır.",
            code: py`
              import math

              print(math.sqrt(144))
              print(math.pi)
            `,
          },
          {
            text: "Sadece ihtiyacın olan parçaları `from ... import ...` ile alabilirsin.",
            code: py`
              from math import floor, ceil

              print(floor(3.7), ceil(3.2))
            `,
          },
          {
            text: "`random` rastgele değer üretir; her çalıştırmada farklı sonuç görürsün.",
            code: py`
              import random

              print("Zar:", random.randint(1, 6))
              print(random.choice(["taş", "kağıt", "makas"]))
            `,
          },
          {
            text: "`datetime` tarihlerle çalışır. İki tarihin farkı gün sayısını verir.",
            code: py`
              from datetime import date

              bugun = date.today()
              yilbasi = date(bugun.year + 1, 1, 1)
              print(bugun)
              print((yilbasi - bugun).days, "gün kaldı")
            `,
          },
        ],
        exercise: {
          prompt: "`random` modülünü kullanarak `zar_at(adet)` fonksiyonunu yaz. `adet` kadar zar atıp sonuçları liste olarak döndürsün. Her zar 1 ile 6 arasında (ikisi de dahil) olmalı.",
          starter: py`
            import random


            def zar_at(adet):
                pass


            print(zar_at(5))
          `,
          hint: "`[random.randint(1, 6) for _ in range(adet)]`",
          solution: py`
            import random


            def zar_at(adet):
                return [random.randint(1, 6) for _ in range(adet)]


            print(zar_at(5))
          `,
          tests: py`
            sonuc = zar_at(200)
            assert isinstance(sonuc, list), "Fonksiyon bir liste döndürmeli."
            assert len(sonuc) == 200, f"zar_at(200) 200 elemanlı liste döndürmeli, seninki {len(sonuc)} elemanlı."
            assert all(isinstance(z, int) and 1 <= z <= 6 for z in sonuc), "Her zar 1 ile 6 arasında bir tam sayı olmalı."
            assert set(sonuc) == {1, 2, 3, 4, 5, 6}, "200 atışta her yüzün en az bir kez gelmesi gerekirdi; 1 ve 6 dahil mi?"
            assert zar_at(0) == [], "zar_at(0) boş liste döndürmeli."
          `,
        },
        quiz: [
          {
            q: "import math sonrası math.sqrt(16) ne döner?",
            options: ["4", "4.0", "16"],
            answer: 1,
            why: "sqrt her zaman float döndürür.",
          },
          {
            q: "from math import pi ne yapar?",
            options: ["Tüm math modülünü siler", "Sadece pi'yi doğrudan kullanılabilir yapar", "pi'nin değerini değiştirir"],
            answer: 1,
            why: "Artık math.pi yerine sadece pi yazabilirsin.",
          },
          {
            q: "random.randint(1, 6) 6 döndürebilir mi?",
            options: ["Evet", "Hayır"],
            answer: 0,
            why: "randint'te iki uç da dahildir (range'den farklı olarak).",
          },
        ],
      },
    ],
    challenge: {
      title: "Kütüphane",
      prompt: "`Kutuphane` sınıfını yaz:\n\n• `ekle(kitap)`: kitabı rafa ekler\n• `odunc_ver(kitap)`: kitabı ödünç verir. Kitap kütüphanede yoksa ya da zaten ödünçteyse `ValueError` fırlatır\n• `iade_et(kitap)`: ödünçteki kitabı rafa geri koyar\n• `musait()`: raftaki kitapların alfabetik sıralı listesini döndürür",
      starter: py`
        class Kutuphane:
            pass


        k = Kutuphane()
        k.ekle("Sefiller")
        k.ekle("Dune")
        k.odunc_ver("Dune")
        print(k.musait())
      `,
      hint: "İki küme tut: `self.raf` ve `self.odunc`. Ödünç verirken kitabı raftan çıkarıp ödünç kümesine taşı.",
      solution: py`
        class Kutuphane:
            def __init__(self):
                self.raf = set()
                self.odunc = set()

            def ekle(self, kitap):
                self.raf.add(kitap)

            def odunc_ver(self, kitap):
                if kitap in self.odunc:
                    raise ValueError(f"{kitap} zaten ödünçte")
                if kitap not in self.raf:
                    raise ValueError(f"{kitap} kütüphanede yok")
                self.raf.remove(kitap)
                self.odunc.add(kitap)

            def iade_et(self, kitap):
                if kitap in self.odunc:
                    self.odunc.remove(kitap)
                    self.raf.add(kitap)

            def musait(self):
                return sorted(self.raf)


        k = Kutuphane()
        k.ekle("Sefiller")
        k.ekle("Dune")
        k.odunc_ver("Dune")
        print(k.musait())
      `,
      tests: py`
        k = Kutuphane()
        for kitap in ["Sefiller", "Dune", "Babil"]:
            k.ekle(kitap)
        assert k.musait() == ["Babil", "Dune", "Sefiller"], f"musait() alfabetik sıralı olmalı: {k.musait()}"
        k.odunc_ver("Dune")
        assert k.musait() == ["Babil", "Sefiller"], "Ödünç verilen kitap rafta görünmemeli."

        def hata_bekle(islem, aciklama):
            try:
                islem()
            except ValueError:
                return
            raise AssertionError(aciklama + " durumunda ValueError fırlatılmalı.")

        hata_bekle(lambda: k.odunc_ver("Dune"), "Zaten ödünçte olan kitap tekrar istendiği")
        hata_bekle(lambda: k.odunc_ver("Yok Böyle Kitap"), "Kütüphanede olmayan kitap istendiği")
        k.iade_et("Dune")
        assert k.musait() == ["Babil", "Dune", "Sefiller"], "İade edilen kitap rafa dönmeli."
        k2 = Kutuphane()
        assert k2.musait() == [], "Her kütüphanenin kendi rafı olmalı."
      `,
    },
  },
];

// Kolay erişim için düz bir ders listesi ve indeksler.
const LESSON_INDEX = [];
COURSE.forEach((unit, u) => {
  unit.lessons.forEach((lesson, l) => {
    LESSON_INDEX.push({ unitIndex: u, lessonIndex: l, unit, lesson });
  });
});

window.COURSE = COURSE;
window.LESSON_INDEX = LESSON_INDEX;
