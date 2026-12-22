# Python Sürüş Akademisi — Tasarım Belgesi

## Amaç ve Neden
`Nesne Tabanlı Programlama` ödevlerindeki hikâyeli, görev tabanlı öğrenme deneyimini (`Masal Mahallesi`, `Galaktik Barınak`) ve [adas_test_demo](file:///C:/Users/User/Desktop/Adas/adas_test_demo/main.py) oyunundaki sıcak retro piksel-art araba temasını birleştirerek, **Python'a girişten döngülere kadar** öğreten, kurulum gerektirmeyen bir **web oyunu** oluşturmak.

## Hedefler, Hedef Dışı ve Kaçınılacaklar
- **Hedefler:**
  - Tarayıcıda tek tıkla açılır, kurulum gerektirmez, GitHub Pages gibi statik ortamlarda paylaşılabilir.
  - Giriş'ten Döngüler'e 9 aşamalı, hikâyeli ve otomatik doğrulamalı Python görevi.
  - Yazılan Python kodunun canlı piksel-art araba sahnesini doğrudan etkilemesi (hareket, hız, fren, far/sinyal, tur, patlama/kıvılcım efektleri).
  - Anlaşılır Türkçe hata ve ipucu mesajları; karakter diyaloglarıyla adım adım yönlendirme.
  - İlerlemenin tarayıcıda (`localStorage`) saklanması ve bitirme sertifikası/özet raporu.
- **Hedef Dışı:**
  - Sunucu / veritabanı / kullanıcı hesabı sistemi.
  - Döngüler sonrası konular (fonksiyonlar, OOP vb.) — sonraki sürümlere bırakıldı.
- **Kaçınılacaklar:**
  - İlk açılışta saniyelerce bekleten ağır indirmeler (örn. zorunlu Pyodide indirmesi).
  - Sonsuz `while True` döngülerinin tarayıcıyı kilitlemesi.
  - Okunması zor piksel fontlar veya karmaşık İngilizce hata mesajları.

## Yaklaşımlar
1. **Masaüstü Python (Tkinter):** `adas_test_demo` altyapısını doğrudan kullanırdı, gerçek Python çalıştırırdı; ancak paylaşım ve kurulum zorluğu nedeniyle elendi.
2. **Web Uygulaması (Seçilen):** Kurulumsuz, linkle paylaşılabilir, her bilgisayarda/tarayıcıda çalışır. Kullanıcı "webde yapalım, kurulumla uğraşmayalım" diyerek bu yolu seçti.

## Mimari ve Teknik Kararlar (Benim Önerilerim)
- **Klasör:** `c:\Users\User\Desktop\Adas\python_surus_akademisi\` (mevcut `adas_test_demo` ve `sigma_adas` dosyalarına dokunulmaz).
- **Teknoloji:** Saf HTML + CSS + JavaScript (ES Modules) + Canvas 2D. Derleme/build adımı yok, sıfır dış bağımlılık.
- **Python Çalıştırma Motoru:** Hızlı ve çevrimdışı çalışan, AST/yorumlayıcı tabanlı güvenli **Python alt-küme çalıştırıcısı** (`js/py_runner.js`).
  - Desteklenenler: yorumlar (`#`), değişkenler ve atamalar (`=`, `+=`, `-=`), `int`/`float`/`str`/`bool`, `print()`, `input()` (görev senaryosu girdileriyle), f-string (`f"..."`), `int()`/`float()`/`str()`/`len()`/`abs()`, aritmetik (`+`, `-`, `*`, `/`, `//`, `%`, `**`), karşılaştırma (`==`, `!=`, `<`, `<=`, `>`, `>=`), mantıksal (`and`, `or`, `not`), `if / elif / else`, `while`, `for ... in range(...)`, `break`, `continue`, girinti (indentation) doğrulaması.
  - Güvenlik: Maksimum adım limiti (örn. 2000 adım) ile sonsuz döngü koruması.
  - Araç kontrol köprüsü: Görevlerde `gaz()`, `fren()`, `saga_gec()`, `sola_gec()`, `tur_at()`, `kontrol_et()` gibi sade sürüş komutları veya değişken çıktıları sahnedeki arabayı hareket ettirir.
- **Görsel Tasarım (`adas_test_demo` paleti):**
  - Arka plan/çerçeve: `#1b1511`, `#2d2520`, `#3d322a`, `#54463a`, `#7a6753`
  - Metin/kağıt: `#f3e8cf`, `#d9c9a6`, `#a8967a`, `#efe3c6`
  - Vurgu/durum: `#e6a23c` (amber), `#f3c15a`, `#d4503a` (kırmızı), `#6aa84f` (yeşil), `#6f9bc0` (mavi)
  - Yol: `#4a4c55` asfalt, kesikli şerit çizgileri, piksel-art ağaç/tünel/tabela/araç sprite'ları, lastik izi ve çarpma/patlama partikül efektleri.
  - Tipografi: UI için okunabilir `Segoe UI` (fallback sistem sans), kod için `Consolas` (fallback monospace).
  - Tam ekran (`F11` veya buton) desteği.
- **Arayüz Yerleşimi (Dersler Ana Ekranı + 3 Bölmeli Kokpit):**
  - **Dersler / Müfredat Ekranı (`busraozcann.github.io` tarzı):** Açılışta tüm 9 dersi kartlar halinde gösteren düzenli bir ders listesi görünümü. Üstte genel ilerleme çubuğu (tamamlanan ders sayısı, toplam puan, sertifika/özet butonu). Her ders kartında: ders numarası (`DERS 01` .. `DERS 09`), konu etiketi (`Giriş`, `Değişkenler`, `Koşullar`, `Döngüler` vb.), başlık, kısa açıklama, puan ve durum rozeti (`Tamamlandı` / `Devam Et` / `Başla`). Tüm derslere istenildiği an tıklayıp girilebilir; üst bardaki **Dersler** butonu ile her zaman bu görünüme dönülür.
  - **Oyun / Kokpit Görünümü (3 Bölmeli):**
    - Üst bar: **Dersler**'e dönüş butonu, aktif ders adı, önceki/sonraki ders geçişi, toplam puan/rozet, tam ekran (`F11`) ve sıfırlama butonları.
    - Sol panel: Karakter diyalog kartları (**Usta Kadir** & **Selin**), görev açıklaması, kontrol listesi adımları, açılabilir ipucu.
    - Orta panel: Canlı piksel-art Canvas sürüş sahnesi + HUD (hız, yakıt, mesafe, tur, vites/durum).
    - Sağ panel: Python kod editörü (satır numaraları + `Tab` girinti desteği), **Çalıştır**, **Sıfırla**, **Çözüm İpucu** butonları, konsol çıktısı ve Türkçe kontrol sonucu.

## 9 Aşamalı Müfredat (Giriş → Döngüler)
1. **Telsiz Açılışı (`print`)**: Ekrana `"Motor hazır!"` ve sürücü adını yazdırarak garaj kapısını aç.
2. **Araç Kimlik Kartı (Değişkenler & Tipler)**: `model`, `hiz`, `yakit`, `turbo` değişkenlerini doğru tiplerle tanımla.
3. **Sürücü Ayarları (`input` & Tip Dönüşümü)**: Girilen metin hız limitini `int()` ile sayıya çevir ve hedef hızı ayarla.
4. **Yakıt & Mesafe Hesabı (Operatörler)**: Mesafe ve tüketimden kalan yakıtı hesapla, istasyona yetip yetmeyeceğini yazdır.
5. **Radar Kontrolü (Karşılaştırma & Mantık)**: `mesafe`, `hiz` ve `yagmur` değişkenleriyle güvenli sürüş şartını (`and`/`or`) hesapla.
6. **Trafik Işığı (`if / elif / else`)**: Işık rengine göre `"DUR"`, `"YAVAŞLA"` veya `"GEÇ"` kararı ver ve arabayı hareket ettir.
7. **Isınma Turu (`while` Döngüsü)**: `hiz` 60 km/h olana kadar her adımda hızı artırıp yazdır; araba pistte hızlansın.
8. **Şerit ve Engel Taraması (`for` + `range`)**: 1'den 5'e kadar sensör noktalarını tara, toplam engeli say.
9. **Final Parkuru (`for` + `if` Birleşimi)**: 6 metrelik/adımlık parkurda engelli adımlarda `fren()`, boş adımlarda `gaz()` çağırarak bitiş çizgisine çarpmadan ulaş.

## Üretilecek Dosyalar
- `index.html` — Ana uygulama iskeleti
- `styles.css` — `adas_test_demo` paletli retro-modern arayüz stilleri
- `js/missions.js` — 9 bölüm, diyaloglar, başlangıç kodları, ipuçları ve doğrulama kuralları
- `js/py_runner.js` — Güvenli, hafif Python alt-küme yorumlayıcısı ve Türkçe hata mesajları
- `js/renderer.js` — Piksel-art Canvas sürüş sahnesi, sprite'lar, animasyonlar ve patlama/kıvılcım efektleri
- `js/app.js` — Uygulama akışı, editör UX (`Tab`, satır no), `localStorage`, rapor/sertifika ekranı
- `README.md` — Çalıştırma ve GitHub Pages yayınlama talimatları

## Geliştiriciye (Bigi) Bırakılan Detaylar
- Satır içi animasyon zamanlamaları, piksel sprite detayları ve küçük ses/efekt dokunuşları.
- Doğrulama esnasında olası farklı değişken yazımlarına karşı temiz, net Türkçe yönlendirmeler.
