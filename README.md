# Python Sürüş Akademisi

Dokuz derslik Türkçe Python sürüş oyunu. Derleme, paket yükleme, CDN veya hesap gerekmez.

## Bilgisayarda çevrimdışı çalıştırma

Tarayıcıların ES modüllerine uyguladığı dosya erişim kısıtları nedeniyle klasörü HTTP üzerinden açın. Python 3 kuruluysa oyun klasöründe PowerShell açıp şu komutu çalıştırın.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

[Oyunu açın](http://127.0.0.1:8000/). Terminal açık kaldığı sürece internet bağlantısı gerekmez. Durdurmak için Ctrl+C kullanın. Diğer sistemlerde py yerine python3 veya herhangi bir statik HTTP sunucusu kullanılabilir. Oyun kodu tarayıcıda çalışır.

## GitHub Pages

index.html, styles.css ve js klasörünü deponun ana dizinine ekleyip main dalına gönderin. Settings → Pages → Deploy from a branch altında main ve / (root) seçip kaydedin. Yayın tamamlanınca Pages bağlantısını açın. Çevrimdışı kullanım için dosyaları yerel olarak saklayın.

## Oynanış

Her ders açıktır. Tab ve Shift+Tab girintiyi dört boşluk değiştirir. Ctrl+Enter kodu çalıştırır. F11 tam ekranı açıp kapatır. Sıfırla ve Çözüm Örneği o dersin kayıtlı kodunu değiştirir. Başarı puanı ders başına bir kez verilir. İlk sekiz ders 100’er, final 150 XP kazandırır.

Kod, tamamlanan dersler, puan ve isteğe bağlı ad aynı tarayıcı ve site adresinde localStorage içinde saklanır. Site verilerini temizlemek kayıtları siler. Sertifika / Özet ekranından raporu, dokuz ders tamamlandığında sertifikayı yazdırabilir veya tarayıcıdan PDF olarak kaydedebilirsiniz.

## Yorumlayıcı

Eğitim amaçlı alt küme sayıları, metinleri, True, False, None, değişkenleri, temel işlemleri, basit f-string ifadelerini, koşulları ve döngüleri destekler. input() dersin hazır girdisini okur. gaz(), fren(), dur(), saga_gec(), sola_gec(), tur_at() ve kontrol_et() sahneye sıralı komutlar gönderir. Sensör ikinci ve dördüncü çağrılarda True döndürür.

Yürütme 2000 adımla sınırlıdır. Python kodu JavaScript olarak değerlendirilmez. Tam Python uyumluluğu yoktur. Sayılar JavaScript sayı türünü kullanır. Modül yükleme, fonksiyon ve sınıf tanımı, koleksiyon sözdizimi, gelişmiş biçimlendirme ve çok satırlı ifadeler desteklenmez. Kontroller derslerde belirtilen değişken adlarını ve senaryoları esas alır.
