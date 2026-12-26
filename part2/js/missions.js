import {runPython} from './py_runner.js?v=16'
import {PART} from './config.js?v=16'

export const groups=['Giriş','Metinler','Operatörler & Mantık','Listeler','Koşullar','Döngüler']

// Ders sırası. Numaralar derslerin kalıcı kimliğidir (kayıtlar bunlara göre tutulur).
// Part 1 = Temeller, Part 2 = Akış Kontrolü. PART=0 olduğunda ikisi art arda yüklenir.
export const ORDER={1:[1,2,10,3,11,12,13,4,5,14,15],2:[6,16,7,17,8,18,19,9]}

const KADIR=['kadir','Usta Kadir'],SELIN=['selin','Selin'],POLIS=['polis','Polis Bey']

const data=[
{
  id:1,scene:1,group:'Giriş',title:'Garaj Kapısı Açılıyor',topicTag:'print & yorum',
  summary:'Kırmızı çizgili spor arabayı garajdan çıkar.',
  first:'Kornaya iki kere bastım. Kapı açılmadı ama üst kattaki amca uyandı.',
  second:'Şifreyi ekrana yazdıralım. Kapı “Motor hazır!” mesajını bekliyor. Kodun başına da bir açıklama notu bırak.',
  objective:'Bir açıklama satırı yaz, sonra print ile kapıya Motor hazır! mesajını gönder.',
  steps:['# ile başlayan bir açıklama satırı yaz. Python açıklamaları çalıştırmaz.','print ile “Motor hazır!” yazdır.'],
  starterCode:'',
  hint:'Açıklama satırı # ile başlar. print("Merhaba") örneğindeki mesajı değiştir.',
  guide:'print, parantez içine yazılan mesajı ekrana yazdırır. Metinler tırnak içinde yazılır. Kapının beklediği mesajı, sonundaki ünlem dahil, harfi harfine yaz. # işaretiyle başlayan satır açıklamadır: Python onu atlar, sen de kodunu anlatmak için kullanırsın. Açıklamayı ayrı bir satıra ya da print satırının sonuna yazabilirsin.'
},
{
  id:2,scene:2,group:'Giriş',title:'Yedek Lastik Krizi!',topicTag:'Değişkenler & Tipler',
  summary:'Lastikçiye bir sokak kala lastiğin patladı!',
  first:'Pısss! Şu sese bak. Lastikçi tabelasını görünce bizimki kendini bıraktı.',
  second:'Arabaya bir ad verip hızı sıfırla. Lastik basıncını ondalıklı yaz. Yedeği True yapınca bagajdan nasıl fırladığına bak! Sonra type() ile basıncın türünü sor.',
  objective:'model, hiz, basinc ve yedek_lastik için sırasıyla metin, tam sayı, ondalıklı sayı ve mantıksal değer kullan. type() ile türü yazdır.',
  steps:['model için tırnak içinde bir ad seç.','hiz = 0 yaz. Tam sayıyı tırnaksız kullan.','basinc = 2.5 yaz. Ondalık için nokta kullan.','yedek_lastik = True yaz. T büyük olsun.','print(type(basinc)) ile basinc değişkeninin türünü yazdır.'],
  starterCode:`# Dört satır yaz. İlkine örnek: model = "Boncuk"\n# Sonra hiz = 0, basinc = 2.5 ve yedek_lastik = True yaz. Her biri ayrı satırda olsun.\n`,
  hint:'Metni tırnak içine al. 0, 2.5 ve True için tırnak kullanma. type(x) değişkenin türünü verir, print ile yazdır.',
  guide:'Python\'da değişken ad = değer biçiminde oluşur ve her değişken ayrı satıra yazılır. Metin tırnak içinde yazılır. Tam sayı yalnızca rakamdır. Ondalık sayıda virgül yerine nokta kullanılır. True ve False tırnaksız yazılır ve ilk harfleri büyüktür. type(değişken) değerin türünü verir: str, int, float, bool gibi. Türü görmek için onu print içine koy.'
},
{
  id:10,scene:1,group:'Giriş',title:'Garaj Kayıt Defteri',topicTag:'Adlandırma & Çoklu atama',
  summary:'Defteri kurallara uygun adlarla doldur.',
  first:'Garaj defterine araçları yazıyorum ama “YAS” ile “yas” iki ayrı kişi çıktı. Harf büyüklüğü bu kadar önemli mi?',
  second:'Python\'da çok önemli! Değişken adı harf ya da _ ile başlar, rakamla başlamaz, boşluk ve tire içermez. Hadi defteri düzenleyelim.',
  objective:'Kurallara uygun adlarla değişkenler tanımla. Tek satırda birden çok değişkene değer ata.',
  steps:[
    'Tek satırda üç değişken tanımla: marka, renk, model = "Ford", "Kırmızı", "Focus"',
    'yas = 30 ve YAS = 35 yaz. Büyük küçük harf farklı değişken demektir.',
    '_depo_no = 7 ve kapi2 = 2 yaz. Ad _ ile başlayabilir, sonunda rakam olabilir.',
    'x = y = z = 0 yazarak üç değişkene aynı değeri ver.'
  ],
  starterCode:'# Her kural için bir satır yaz\n',
  hint:'2kapi geçersiz, kapi2 geçerli. ilk-arac ve ilk arac geçersiz, ilk_arac geçerli. Çoklu atamada soldaki ve sağdaki değer sayısı aynı olmalı.',
  guide:'Değişken adı harf ya da _ ile başlar. Rakamla başlayamaz, tire ve boşluk içeremez. Büyük küçük harf ayrıdır: yas ile YAS iki ayrı değişkendir. Virgülle ayırarak soldaki adlara sağdaki değerleri sırayla verebilirsin: a, b = 1, 2. Aynı değeri birden çok değişkene vermek için = işaretlerini zincirle: a = b = c = 0.'
},
{
  id:3,scene:3,group:'Giriş',title:'Polis Bey Kenara Çekti',topicTag:'input & tip dönüşümü',roles:[POLIS,KADIR],
  summary:'Polis Bey’in tabela sınavını geç.',
  first:'Merhaba! Ekip arabasının yanındaki tabelada kaç yazıyor? Sarı taksi “elli” dedi, ben sayı istiyorum.',
  second:'Tabela bize “50” metnini, mesafe levhası da “7.5” metnini gönderiyor. int ve float ile tırnaklardan kurtulalım!',
  objective:'Otomatik gelen ilk girdiyi int ile hiz_siniri, ikincisini float ile mesafe içinde sakla.',
  steps:['Önce 50 girdisini int(input()) ile tam sayıya çevirip hiz_siniri değişkenine ata.','Sonra 7.5 girdisini float(input()) ile ondalıklı sayıya çevirip mesafe değişkenine ata.'],
  starterCode:'# 50 ve 7.5 sırayla otomatik gelecek. Elle yazmana gerek yok.\n',
  hint:'İçten dışa oku. Önce input(), sonra int(input()). Ondalıklı değer için int yerine float kullan.',
  inputs:['50','7.5'],
  guide:'input() girdiyi her zaman metin olarak verir. Sayıya çevirmek için input()\'u int(...) ya da float(...) parantezinin içine al ve sonucu = ile bir değişkene ata. Tam sayı için int, ondalıklı sayı için float kullanılır. Girdiler sırayla okunur: ilk input() ilk değeri, ikinci input() ikinci değeri alır.'
},
{
  id:11,scene:3,group:'Metinler',title:'Plaka Kontrolü',topicTag:'Metin indeksi, len, in',roles:[POLIS,SELIN],
  summary:'Plakanın harflerini tek tek oku ve say.',
  first:'Plakanızı okuyayım. Her karakterin bir sıra numarası var ama saymaya sıfırdan başlıyoruz!',
  second:'Köşeli parantez içine numarayı yazarsın. Sondan saymak için -1, -2 kullanılır. len() karakterleri sayar, in ise bir parçayı arar.',
  objective:'Metnin karakterlerine indeksle ulaş, uzunluğunu bul ve içinde parça ara.',
  steps:[
    'plaka = "34 KDR 07" değerini koru.',
    'ilk = plaka[0] ve son = plaka[-1] ile ilk ve son karakteri al.',
    'uzunluk = len(plaka) yaz ve print(uzunluk) ile yazdır.',
    'var_mi = "KDR" in plaka yaz. in, parçayı metnin içinde arar.'
  ],
  starterCode:'plaka = "34 KDR 07"\n',
  hint:'Numaralandırma 0\'dan başlar: plaka[0] ilk karakterdir. Sondan sayarken plaka[-1] son karakterdir.',
  guide:'Bir metnin her karakterinin sıra numarası (indeks) vardır ve numaralar 0\'dan başlar. metin[0] ilk karakteri verir. Eksi sayılar sondan sayar: metin[-1] son karakterdir. len(metin) toplam karakter sayısını verir; boşluklar da sayılır. "parça" in metin ifadesi parça metnin içinde varsa True, yoksa False verir. Sonuçları değişkene atayıp kontrol et.'
},
{
  id:12,scene:3,group:'Metinler',title:'Plakayı Parçala',topicTag:'Metin dilimleme',roles:[POLIS,SELIN],
  summary:'Plakayı dilimle ve yeniden birleştir.',
  first:'İhbar geldi: il kodu, harfler ve numara ayrı ayrı lazım. Plakayı parçalara bölebilir misin?',
  second:'Dilim yazımı [baş:son]. Son değer dahil değil! Boş bırakırsan baştan ya da sondan alır. Sonra + ile parçaları birleştiririz.',
  objective:'Dilimle plakayı üç parçaya ayır, + ile yeniden birleştirip yazdır.',
  steps:[
    'il = plaka[0:2] ile ilk iki karakteri (il kodunu) al.',
    'harfler = plaka[3:6] ile ortadaki üç harfi al.',
    'numara = plaka[-2:] ile son iki karakteri al.',
    'tam = il + " " + harfler + " " + numara ile parçaları birleştir ve print(tam) ile yazdır.'
  ],
  starterCode:'plaka = "34 KDR 07"\n',
  hint:'plaka[0:2] 0. ve 1. karakteri verir, 2. dahil değildir. plaka[-2:] sondan iki karakteri alır. Boşluk da bir metindir: " ".',
  guide:'metin[baş:son] baştaki indeksten başlar, sondaki indeksten bir önceki karaktere kadar gider. Yani son indeks dahil değildir. Baş boşsa baştan, son boşsa sona kadar alınır. Negatif sayılar sondan sayar: metin[-2:] son iki karakterdir. Metinleri + ile yan yana birleştirirsin; aralarına boşluk koymak için " " ekle.'
},
{
  id:13,scene:5,group:'Metinler',title:'Levha Düzeltme',topicTag:'Metin fonksiyonları & format',
  summary:'Metin fonksiyonlarıyla bozuk levhayı onar.',
  first:'Radar levhası bozulmuş! Başında sonunda boşluk var, yazı da hep küçük harf.',
  second:'Metin metotları yardıma koşar: strip, upper, lower, replace, split ve format. Her biri yeni bir metin ya da liste üretir.',
  objective:'strip, upper, replace, split ve format ile levha metnini düzelt.',
  steps:[
    'temiz = levha.strip() ile baştaki ve sondaki boşlukları sil.',
    'buyuk = temiz.upper() ile bütün harfleri büyüt. (lower() küçültür.)',
    'yeni = temiz.replace("50", "30") ile 50\'yi 30 yap.',
    'parcalar = temiz.split(" ") ile metni kelime listesine ayır.',
    'mesaj = "Hız sınırı {} km/sa".format(sinir) yaz ve print(mesaj) ile yazdır.'
  ],
  starterCode:'levha = "  hız sınırı: 50  "\nsinir = 30\n',
  hint:'Metotlar nokta ile çağrılır: metin.metot(). Sonucu bir değişkene atamayı unutma. format içinde {} yerine parantezdeki değer gelir.',
  guide:'Metin metotları metnin sonuna nokta konarak çağrılır ve yeni bir değer döndürür; asıl metin değişmez. strip() baştaki ve sondaki boşlukları siler. upper() büyük, lower() küçük harf yapar. replace(eski, yeni) parçayı değiştirir. split(ayırıcı) metni bir listeye böler. "...{}...".format(değer) süslü parantezin yerine değeri koyar; birden çok değer varsa {0}, {1} ile sıra verebilirsin.'
},
{
  id:4,scene:4,group:'Operatörler & Mantık',title:'Yakıt Hesabı',topicTag:'Operatörler & Metin',
  summary:'Benzinlikte kalan yakıtı hesapla.',
  first:'Mavi kamyonun deposu bizim garaj kadar! Bizimkinde yola çıkarken 20 litre vardı.',
  second:'Şehir turuna 12 litre gitti. Fişin arkasına hesap yapma, Python var! Sonucu da bir cümleyle birleştirip yazdır.',
  objective:'Harcanan litreyi başlangıç miktarından çıkar, sonucu metinle birleştirip Kalan: 8 olarak yazdır.',
  steps:['depo = 20 ve harcanan = 12 değerlerini koru.','kalan = depo - harcanan ile farkı bul.','mesaj = "Kalan: " + str(kalan) ile metni birleştir ve print(mesaj) ile yazdır.'],
  starterCode:'depo = 20\nharcanan = 12\n',
  hint:'Çıkarma için eksi işaretini kullan. Sayıyı metne str() çevirir, + iki metni birleştirir. Çıktı Kalan: 8 olmalı.',
  guide:'Önce çıkarma işlemini bir değişkene ata. + işareti sayı ile metni birleştiremez. Bu yüzden sayıyı str(...) ile metne çevirip metnin yanına ekle. Birleşmiş metni mesaj değişkenine ata ve print ile yazdır. İki parça arasındaki boşluğa dikkat et.'
},
{
  id:5,scene:5,group:'Operatörler & Mantık',title:'Yağmurlu Radar Yolu',topicTag:'Karşılaştırma & Mantık',
  summary:'Radarın koşullarını bir araya getir.',
  first:'Yağmur bitti, silecekler hâlâ alkış tutuyor. Öndeki SUV kaç metre uzakta?',
  second:'30 metre! Oyundaki radar en az 20 metre mesafe ve yağmursuz hava istiyor. Radar mesafe 0 ise hiç çalışmaz.',
  objective:'İki koşul da sağlanıyorsa guvenli True olsun. Koşullardan biri bile tehlikeliyse acil_fren True olsun. bool() ile radarın açık olup olmadığını bul.',
  steps:[
    'mesafe = 30 ve yagmur = False değerlerini koru.',
    'guvenli için mesafe >= 20 koşulunu kullan.',
    'Aynı koşula and not yagmur ekle.',
    'acil_fren = mesafe < 10 or yagmur yaz. or koşullardan biri doğruysa True verir.',
    'radar_acik = bool(mesafe) yaz. bool(0) False, diğer sayılar True verir.'
  ],
  starterCode:'mesafe = 30\nyagmur = False\n',
  hint:'and iki koşulu birleştirir. not yagmur yağmur yok demek. or ise iki koşuldan biri yeter. bool(değer) değeri True ya da False yapar.',
  guide:'Karşılaştırmalar (>=, <) True ya da False üretir. and iki koşulun da doğru olmasını ister. or ikisinden birinin doğru olmasını yeterli sayar. not değeri tersine çevirir. Her değişken için ayrı satır yaz. guvenli için önce mesafe şartını yaz, sonra and ile yağmurun olmadığını ekle. acil_fren için çok yakın mesafe şartını or ile yağmur durumuna bağla. bool(x) boş ya da sıfır değerleri (0, "", boş liste) False, diğer değerleri True yapar.'
},
{
  id:14,scene:2,group:'Listeler',title:'Bagaj Listesi',topicTag:'Liste, indeks & dilim',
  summary:'Bagaj eşyalarını listeye diz.',
  first:'Bagajda ne var ne yok kimse bilmiyor! Bir liste yapıp eşyaları sıraya dizelim.',
  second:'Liste köşeli parantezle yazılır, elemanlar virgülle ayrılır. Metindeki gibi indeksle ve dilimle ulaşırız. Metnin aksine listedeki elemanı değiştirebiliriz.',
  objective:'Bir liste oluştur, elemanlara indeks ve dilimle ulaş, bir elemanı değiştir, listeyi yazdır.',
  steps:[
    'bagaj listesini oluştur: kriko, lastik, su, battaniye. Her eleman tırnak içinde, virgülle ayrılmış olsun.',
    'ilk = bagaj[0] ve son = bagaj[-1] ile ilk ve son eşyayı al.',
    'ortadakiler = bagaj[1:3] ile ikinci ve üçüncü eşyayı al.',
    'bagaj[0] = "yedek lastik" ile ilk eşyayı değiştir.',
    'print(bagaj) ile listeyi yazdır.'
  ],
  starterCode:'# Önce bagaj listesini yaz\n',
  hint:'bagaj[0] ilk eleman, bagaj[-1] sonuncudur. bagaj[1:3] 1. ve 2. indeksteki elemanları verir. Değiştirmeyi, ilk ve son eşyayı aldıktan sonra yap.',
  guide:'Liste, elemanları köşeli parantez içinde virgülle ayrılmış bir koleksiyondur: ["a", "b"]. İndeks 0\'dan başlar, -1 son elemandır. liste[1:3] dilimi 1. ve 2. indeksteki elemanları verir. liste[0] = yeni ile eleman değiştirilir. Eleman değiştirmeden önce eski değerlere ihtiyacın varsa onları önce başka değişkene al. print(liste) listeyi köşeli parantezli biçimde yazar.'
},
{
  id:15,scene:2,group:'Listeler',title:'Bagajı Düzenle',topicTag:'Liste metotları',
  summary:'Listeye ekle, çıkar ve birleştir.',
  first:'Yangın tüpü eksik, su da bozulmuş. Bagaj listesini düzeltelim.',
  second:'append sona ekler, remove değeri siler. İki listeyi + ile birleştirebilirsin. in ise bir şeyin listede olup olmadığını sorar.',
  objective:'append ile ekle, remove ile sil, + ile birleştir, in ile ara.',
  steps:[
    'bagaj.append("yangın tüpü") ile listeye yeni eşya ekle.',
    'bagaj.remove("su") ile suyu listeden çıkar.',
    'tum = bagaj + ek ile iki listeyi birleştir.',
    'yedek_var = "lastik" in bagaj ile lastiğin bagajda olup olmadığını sor.',
    'print(tum) ile birleşik listeyi yazdır.'
  ],
  starterCode:'bagaj = ["kriko", "lastik", "su"]\nek = ["fener", "çanta"]\n',
  hint:'Metotlar nokta ile çağrılır: liste.append(değer). remove listede olmayan değeri silemez. Listeleri birleştirirken ek listeyi sonra ekle.',
  guide:'liste.append(x) listenin sonuna x ekler. liste.remove(x) listedeki ilk x değerini siler; x yoksa hata verir. İki listeyi + ile art arda birleştirirsin ve yeni bir liste elde edersin. x in liste, x listede varsa True, yoksa False verir. Sıra önemli: önce ekle, sonra sil, sonra birleştir.'
},
{
  id:6,scene:6,group:'Koşullar',title:'Kavşak & Trafik Işığı',topicTag:'if / elif / else',roles:[POLIS,SELIN],
  summary:'Üç renk için üç farklı komut yaz.',
  first:'Kavşakta prova var! Ben ışıkları değiştireceğim, sen hem kararı söyle hem arabayı yönet.',
  second:'Sarı taksiye bakma, o hep sarı. Trafik ışığını izle! Üç rengi de deneyeceğiz.',
  objective:'if, elif ve else ile her renk için mesajı yazdırıp ilgili komutu çağır.',
  steps:['isik için "kırmızı", "sarı" veya "yeşil" seç.','if ile kırmızıda DUR yazdır ve dur() çağır.','elif ile sarıda YAVAŞLA yazdır ve fren() çağır.','else ile yeşilde GEÇ yazdır ve gaz() çağır.'],
  starterCode:'isik = "kırmızı"\n# if isik == "kırmızı": ile başla\n',
  hint:'if, elif ve else satırlarını hizala. İçlerini dört boşluk girintile.',
  guide:'isik değişkenine önce bir renk ver. if ilk durumu, elif sonraki durumu, else kalan her şeyi yakalar. Rengi == ile karşılaştır. if, elif ve else satırları iki nokta ile biter. Altındaki satırlar dört boşluk içeriden başlar. Her renk için önce mesajı yazdır, sonra o rengin komutunu çağır. Kontrol üç rengi de ayrı ayrı dener.'
},
{
  id:16,scene:6,group:'Koşullar',title:'Yaya Geçidi',topicTag:'İç içe if & tek satır if-else',roles:[POLIS,KADIR],
  summary:'Yeşil ışıkta bile yayayı kontrol et.',
  first:'Yeşil yanıyor diye gözünü kapatıp geçilmez! Yaya var mı bakmak lazım.',
  second:'Bir if\'in içine ikinci bir if koyabilirsin, buna iç içe koşul denir. İç satırlar bir kademe daha girintili olur. Son olarak tek satırlık if-else ile durumu yazarız.',
  objective:'İç içe if ile ışığı ve yayayı kontrol et. Tek satırlık if-else ile durum değişkenini doldur.',
  steps:[
    'if isik == "yeşil": ile başla. Bu if\'in içine ikinci bir if yaz.',
    'İçteki if yaya için: yaya True ise print("YAYA GEÇİYOR") yazdır ve fren() çağır. Değilse else ile print("GEÇ") yazdır ve gaz() çağır.',
    'Dıştaki if\'in else kısmında print("DUR") yazdır ve dur() çağır.',
    'durum = "serbest" if isik == "yeşil" else "yasak" satırını en alta, en sola yaz.'
  ],
  starterCode:'isik = "yeşil"\nyaya = True\n',
  hint:'İçteki if ve else, dıştaki if\'ten bir kademe (dört boşluk) içeride olmalı. Dıştaki else ise dıştaki if ile aynı hizada başlar.',
  guide:'İç içe koşulda dıştaki if doğru olursa içindeki satırlar çalışır; içindeki if de kendi koşulunu sorar. Her kademe dört boşluk içeriden başlar. Dıştaki else, dıştaki if ile aynı hizada olmalı; içteki else de içteki if ile aynı hizada. Tek satırlık biçim: değer1 if koşul else değer2. Koşul doğruysa değer1, değilse değer2 olur. Bu satırı if bloklarının dışına, en sola yaz.'
},
{
  id:7,scene:7,group:'Döngüler',title:'Isınma Turu',topicTag:'while & break',
  summary:'Dört adımda 40’a ulaş.',
  first:'Motor daha uyanamadı. İlk turda bana “beş dakika daha” dedi.',
  second:'Dükkânların önünden geçerken her turda hıza 10 ekle. Gösterge 100’e kadar çıkabilir ama 40’a gelince break ile döngüyü kes!',
  objective:'Hız 100’den küçükken artır, her yeni değeri yazdır ve 40’a ulaşınca break ile dur.',
  steps:['hiz = 0 ile başla ve while hiz < 100: yaz.','Döngüde hiz += 10 ile hızı artır.','Her artıştan sonra print(hiz) ile 10, 20, 30, 40 yazdır.','if hiz == 40: ile kontrol et ve altına break yaz.'],
  starterCode:'hiz = 0\n',
  hint:'hiz += 10 ve print(hiz) döngünün içinde olsun. if hiz == 40: satırının altına dört boşlukla girintili break yaz.',
  guide:'while, koşul doğru kaldığı sürece alt satırları tekrarlar. Önce hiz\'i sıfırla, sonra while koşulunu yaz. Döngünün içindeki satırlar dört boşluk girintili olur: hızı artır, yeni değeri yazdır, sonra if ile hızın 40 olup olmadığına bak. break\'i if\'in altına, bir kademe daha içeri yaz. break çalışınca döngü hemen biter.'
},
{
  id:17,scene:7,group:'Döngüler',title:'Uğursuz Otuz',topicTag:'while & continue',
  summary:'30’u atlayarak 60’a kadar say.',
  first:'Göstergede 30 yazısını görmeyi sevmiyorum, uğursuz geliyor!',
  second:'continue o turun kalanını atlar ve döngünün başına döner. Hızı artır, 30’a denk gelirse yazdırmadan geç.',
  objective:'Hız 60’tan küçükken artır. 30’u continue ile atla, diğer değerleri yazdır.',
  steps:[
    'hiz = 0 ile başla ve while hiz < 60: yaz.',
    'Döngünün ilk satırında hiz += 10 ile hızı artır.',
    'if hiz == 30: ile kontrol et ve altına continue yaz.',
    'Kalan hızları print(hiz) ile yazdır. Çıktı 10 20 40 50 60 olmalı.'
  ],
  starterCode:'hiz = 0\n',
  hint:'Önce artır, sonra if ile kontrol et, en son yazdır. print satırı continue\'dan sonra gelirse 30 için çalışmaz.',
  guide:'continue, döngünün o turundaki kalan satırları atlar ve koşulu yeniden kontrol eder. Bu yüzden hızı artıran satır en başta olmalı; yoksa döngü sonsuza kadar aynı değerde kalır. Sıra: hızı artır, if ile 30 mu diye bak (doğruysa continue), değilse sıradaki print ile yazdır.'
},
{
  id:8,scene:8,group:'Döngüler',title:'Koni Taraması',topicTag:'for + range',
  summary:'Beş noktadaki gizli konileri say.',
  first:'Turuncu koniler saklambaç oynuyor. Biri bariyerin arkasına saklanmış, şapkası görünüyor!',
  second:'Sensörün adı kontrol_et(). Koni görünce True döndürüyor. Aynı noktayı iki kere tarama!',
  objective:'Her noktayı bir kez tara ve bulduğun konilerin toplamını en sonda yazdır.',
  steps:['for ve range ile 1’den 5’e kadar ilerle.','Her noktada kontrol_et() çağır.','True gelince toplam değerini 1 artır. Döngü bitince toplamı yazdır.'],
  starterCode:'toplam = 0\n',
  hint:'range(1, 6) beş tur sürer. Döngüde if kontrol_et(): yaz. Altına toplam += 1 ekle. print(toplam) en solda olsun.',
  guide:'range(baş, son) son değeri dahil etmez. 1\'den 5\'e kadar gitmek için son değeri bir fazla ver. Toplam sayacı döngüden önce hazır olmalı. Döngü içinde kontrol_et()\'i bir if satırında çağır, böylece her nokta bir kez taranır. Sensör True verince sayacı 1 artır. Yazdırma satırını döngünün dışına, en sola yaz.'
},
{
  id:18,scene:1,group:'Döngüler',title:'Parça Kontrolü',topicTag:'for ile liste & metin',
  summary:'Arabanın parçalarını sırayla kontrol et.',
  first:'Kaputun altındaki parçaları bir listeye yazdım. Hepsini sırayla gezelim, frene gelince durup kapıyı açalım!',
  second:'for parca in parcalar: listenin her elemanını sırayla parca değişkenine verir. Metni de aynı şekilde harf harf gezebilirsin.',
  objective:'for ile listeyi gez, her parçayı yazdır, "fren"e gelince break ile dur. Sonra bir metni harf harf gez.',
  steps:[
    'for parca in parcalar: ile listeyi gez.',
    'Döngüde print(parca) ile her parçayı yazdır.',
    'Yazdırdıktan sonra if parca == "fren": ile kontrol et ve altına break yaz. Çıktı far silecek fren olmalı.',
    'Ayrı bir döngü yaz: for harf in "KDR": içinde sayac += 1 ile harfleri say.'
  ],
  starterCode:'parcalar = ["far", "silecek", "fren", "korna"]\nsayac = 0\n',
  hint:'print satırı if satırından önce gelsin ki fren de yazılsın. İkinci for, ilkinden sonra ve en solda başlasın.',
  guide:'for değişken in liste: satırı listenin her elemanını sırayla değişkene verir ve alt satırları o eleman için çalıştırır. Metin de harf harf gezilebilir. break, istenen elemana gelince döngüyü bitirir. Sıra önemli: önce yazdır, sonra kontrol et; böylece durduğun eleman da yazılır. Sayaç değişkeni döngüden önce hazır olmalı; metinde her harfte sayacı 1 artır.'
},
{
  id:19,scene:1,group:'Döngüler',title:'Etap Haritası',topicTag:'range adımı, for-else, iç içe for',
  summary:'Adımlı sayım, for-else ve iç içe döngü.',
  first:'Rallinin haritasında kilometre taşları var; ayrıca sol ve sağ şeritte ikişer etap koşulacak.',
  second:'range(baş, son, adım) adım adım sayar. for\'un sonuna else eklersen döngü break olmadan bitince çalışır. İç içe for ise dıştaki her tur için içtekini baştan döndürür.',
  objective:'range ile adımlı say, for-else yaz, iç içe for ile şerit ve etapları yazdır.',
  steps:[
    'for km in range(2, 20, 6): ile 2, 8, 14 değerlerini print(km) ile yazdır.',
    'Döngünün altına, en sola else: yaz ve içine print("Tur tamam") ekle.',
    'for serit in ["sol", "sağ"]: içine ikinci bir for yaz: for etap in range(1, 3): ve print(serit, etap) yazdır.'
  ],
  starterCode:'# Üç bölümü sırayla yaz\n',
  hint:'else, for ile aynı hizada (en solda) başlar. İç içe döngüde içteki for bir kademe girintili, print iki kademe girintili olur.',
  guide:'range(2, 20, 6) 2\'den başlar, 6\'şar artar ve 20\'ye ulaşmadan durur: 2, 8, 14. for döngüsünün hemen altında, aynı hizadaki else: bloğu döngü break ile kesilmeden bitince çalışır. İç içe döngüde dıştaki döngünün her turunda içteki döngü baştan sona çalışır. Önce sol şeridin iki etabı, sonra sağ şeridin iki etabı yazılır. print içinde virgülle iki değeri yan yana yazdırabilirsin.'
},
{
  id:9,scene:9,group:'Döngüler',title:'Final Şehir Rallisi',topicTag:'for + if',
  summary:'Altı etapta şehir kupasını kap!',
  first:'Fırının önünde start, meydanda finiş! Kupayı göremedim ama içinden simit kokusu geliyor.',
  second:'Kupayı ben doldurdum! 2. ve 5. etapta bariyerler yolu daraltıyor. Simitleri dökmeden gel!',
  objective:'Altı etabı sırayla geç. 2 ve 5’te fren yap, diğerlerinde gaz ver.',
  steps:['for ile 1’den 6’ya kadar ilerle.','if ile 2. ve 5. adımlarda fren() çağır.','Diğer adımlarda gaz() çağır.'],
  starterCode:'# Altı adımlık parkur\n',
  hint:'for i in range(1, 7): içinde if i == 2 or i == 5: kullan. Diğer adımlar için else: yaz.',
  guide:'Altı etap için range\'in son değeri 7 olur. Döngü değişkeni etap numarasını taşır. if ile numaranın 2 ya da 5 olup olmadığını or kullanarak sor. Doğruysa fren(), değilse else içinde gaz() çağır. Her etapta tam olarak bir komut çalışmalı.'
}
]

// Her dersin otomatik kontrolleri. Dizideki her öğe, ekrandaki bir adıma karşılık gelir.
function checksFor(id,k){
  const {v,o,c,t,e,s,test,matches,scans,rangeFromOne,types,run}=k
  const hasComment=s.split('\n').some(l=>/^\s*#.*\S/.test(l)||/\)\s*#.*\S/.test(l))
  const count=re=>(s.match(re)||[]).length
  switch(id){
   case 1:return [hasComment,o.some(line=>line.trim()==='Motor hazır!')]
   case 2:return [typeof v.model==='string'&&v.model.trim(),v.hiz===0,v.basinc===2.5,v.yedek_lastik===true,c.includes('type')&&o.includes("<class 'float'>")]
   case 10:return [
    /^\s*\w+\s*,\s*\w+\s*,\s*\w+\s*=[^=]/m.test(s)&&['marka','renk','model'].every(n=>typeof v[n]==='string'&&v[n].trim()),
    v.yas===30&&v.YAS===35,
    v._depo_no===7&&v.kapi2===2,
    v.x===0&&v.y===0&&v.z===0&&/^\s*\w+\s*=\s*\w+\s*=\s*\w+\s*=/m.test(s)]
   case 3:return [c.includes('int')&&v.hiz_siniri===50&&runPython(s,['55','1']).vars.hiz_siniri===55,
    c.includes('float')&&v.mesafe===7.5&&runPython(s,['55','9.5']).vars.mesafe===9.5]
   case 11:{
    const alt='"1 AB 2"'
    return [typeof v.plaka==='string'&&/^\s*plaka *= *"34 KDR 07"/m.test(s),
     v.ilk==='3'&&v.son==='7'&&matches({plaka:alt},'ilk','1')&&matches({plaka:alt},'son','2'),
     v.uzunluk===9&&o.includes('9')&&matches({plaka:alt},'uzunluk',6),
     v.var_mi===true&&matches({plaka:alt},'var_mi',false)]
   }
   case 12:{
    const alt='"06 ANK 99"'
    return [v.il==='34'&&matches({plaka:alt},'il','06'),
     v.harfler==='KDR'&&matches({plaka:alt},'harfler','ANK'),
     v.numara==='07'&&matches({plaka:alt},'numara','99'),
     v.tam==='34 KDR 07'&&o.includes('34 KDR 07')&&test({plaka:alt}).output.includes('06 ANK 99')]
   }
   case 13:{
    const alt='"  yol 50 var  "'
    return [v.temiz==='hız sınırı: 50'&&matches({levha:alt},'temiz','yol 50 var'),
     v.buyuk==='HIZ SINIRI: 50'&&matches({levha:alt},'buyuk','YOL 50 VAR'),
     v.yeni==='hız sınırı: 30'&&matches({levha:alt},'yeni','yol 30 var'),
     JSON.stringify(v.parcalar)==='["hız","sınırı:","50"]'&&JSON.stringify(test({levha:alt}).vars.parcalar)==='["yol","50","var"]',
     v.mesaj==='Hız sınırı 30 km/sa'&&o.includes('Hız sınırı 30 km/sa')&&matches({sinir:45},'mesaj','Hız sınırı 45 km/sa')]
   }
   case 4:return [v.depo===20&&v.harcanan===12,v.kalan===8&&matches({depo:18},'kalan',6)&&matches({harcanan:10},'kalan',10),
    v.mesaj==='Kalan: 8'&&o.includes('Kalan: 8')&&test({depo:18}).output.includes('Kalan: 6')]
   case 5:return [v.mesafe===30&&v.yagmur===false,
    matches({mesafe:19},'guvenli',false)&&matches({mesafe:20},'guvenli',true),
    v.guvenli===true&&matches({yagmur:'True'},'guvenli',false),
    v.acil_fren===false&&matches({mesafe:5},'acil_fren',true)&&matches({yagmur:'True'},'acil_fren',true),
    v.radar_acik===true&&matches({mesafe:0},'radar_acik',false)]
   case 14:return [
    Array.isArray(v.bagaj)&&v.bagaj.length===4&&JSON.stringify(v.bagaj.slice(1))==='["lastik","su","battaniye"]',
    v.ilk==='kriko'&&v.son==='battaniye',
    JSON.stringify(v.ortadakiler)==='["lastik","su"]',
    Array.isArray(v.bagaj)&&v.bagaj[0]==='yedek lastik'&&/bagaj *\[ *0 *\] *=/.test(s),
    o.includes("['yedek lastik', 'lastik', 'su', 'battaniye']")]
   case 15:return [
    Array.isArray(v.bagaj)&&v.bagaj.includes('yangın tüpü')&&c.includes('append'),
    Array.isArray(v.bagaj)&&!v.bagaj.includes('su')&&v.bagaj.length===3&&c.includes('remove'),
    JSON.stringify(v.tum)==='["kriko","lastik","yangın tüpü","fener","çanta"]'&&test({ek:'["x"]'}).vars.tum?.at(-1)==='x',
    v.yedek_var===true&&test({bagaj:'["kriko", "su"]'}).vars.yedek_var===false,
    o.includes("['kriko', 'lastik', 'yangın tüpü', 'fener', 'çanta']")]
   case 6:{
    const colors=['kırmızı','sarı','yeşil']
    return [colors.includes(v.isik),...colors.map((color,i)=>{
     const a=test({isik:JSON.stringify(color)})
     return !a.error&&a.trace.includes('if')&&a.output.join('').trim()===['DUR','YAVAŞLA','GEÇ'][i]&&
      a.events.length===1&&a.events[0].type===['dur','fren','gaz'][i]
    })]
   }
   case 16:{
    const kinds=a=>a.events.map(x=>x.type).join(' ')
    const g=(isik,yaya)=>run(isik,yaya)
    const ok=(a,out,ev)=>!a.error&&a.output.join('|')===out&&kinds(a)===ev
    return [count(/^\s*if\b/gm)>=2&&['kırmızı','sarı','yeşil'].includes(v.isik),
     ok(g('yeşil',true),'YAYA GEÇİYOR','fren')&&ok(g('yeşil',false),'GEÇ','gaz'),
     ok(g('kırmızı',true),'DUR','dur')&&ok(g('sarı',false),'DUR','dur'),
     !run('kırmızı',true).error&&run('yeşil',true).vars.durum==='serbest'&&run('kırmızı',true).vars.durum==='yasak'&&run('sarı',false).vars.durum==='yasak']
   }
   case 7:return [t.includes('while')&&/^hiz *= *0 *(?:#.*)?$/m.test(s)&&/^ *while +hiz *< *100 *:/m.test(s),
    v.hiz===40&&c.includes('print')&&/^ +hiz *\+= *10 *(?:#.*)?$/m.test(s),o.join(' ')==='10 20 30 40',
    t.includes('if')&&t.includes('break')&&/^ *if +hiz *== *40 *:/m.test(s)]
   case 17:return [t.includes('while')&&/^hiz *= *0 *(?:#.*)?$/m.test(s)&&/^ *while +hiz *< *60 *:/m.test(s),
    /^ +hiz *\+= *10 *(?:#.*)?$/m.test(s)&&v.hiz===60,
    t.includes('if')&&t.includes('continue')&&/^ *if +hiz *== *30 *:/m.test(s),
    o.join(' ')==='10 20 40 50 60']
   case 8:return [rangeFromOne(6),scans===5,t.includes('if')&&v.toplam===2&&o.join(' ')==='2'&&test({toplam:3}).output.at(-1)==='5']
   case 18:return [t.includes('for')&&/^ *for +\w+ +in +parcalar *:/m.test(s),
    o.includes('far')&&o.includes('silecek'),
    o.join(' ')==='far silecek fren'&&t.includes('break')&&test({parcalar:'["a", "fren", "b"]'}).output.join(' ')==='a fren',
    /^ *for +\w+ +in +["']/m.test(s)&&v.sayac===3]
   case 19:return [o.slice(0,3).join(' ')==='2 8 14'&&/range *\( *2 *, *20 *, *6 *\)/.test(s),
    o[3]==='Tur tamam'&&/^else *:/m.test(s),
    o.slice(4).join('|')==='sol 1|sol 2|sağ 1|sağ 2'&&o.length===8&&count(/^\s*for\b/gm)===3]
   case 9:return [rangeFromOne(7),t.filter(x=>x==='if').length===6&&e[1]?.type==='fren'&&e[4]?.type==='fren',types==='gaz fren gaz gaz fren gaz']
  }
  return []
}

// Sahneye gönderilen durum (araba, kapı, radar vb. nasıl tepki versin).
function sceneFor(id,{v,c,scans,e,passed,error}){
  switch(id){
   case 1:case 10:case 18:case 19:return {doorOpen:passed}
   case 2:return {spareTire:v.yedek_lastik===true||passed,tireFixed:passed}
   case 14:case 15:return {spareTire:passed,tireFixed:passed}
   case 3:return {policeMood:passed?'happy':c.includes('input')?'warn':'wait'}
   case 11:case 12:return {policeMood:passed?'happy':'warn'}
   case 4:return {fuelLeft:v.kalan}
   case 5:return {safe:Boolean(v.guvenli)}
   case 13:return {safe:passed?true:error?false:null}
   case 6:case 16:return {lightColor:v.isik,policeMood:passed?'happy':'warn'}
   case 7:case 17:return {speed:v.hiz}
   case 8:return {scanStep:scans}
   case 9:return {rallyStep:e.length}
  }
  return {}
}

const allMissions=data.map(({id,scene,group,title,topicTag,summary,first,second,roles=[KADIR,SELIN],objective,steps,starterCode,hint,guide,inputs=[]})=>{
 const [r1,r2]=roles
 return {id,scene,title,topicTag,group,summary,difficulty:[1,2,3,4,5,10,11,12].includes(id)?'Kolay':'Orta',
 dialogues:[
  {role:r1[0],name:r1[1],text:first},
  {role:r2[0],name:r2[1],text:second}
 ],objective,steps,starterCode,hint,guide,inputs,scenePreset:scene,points:id===9?150:100,
 validate(r){
  const {vars:v,output:o,calls:c,trace:t,events:e,source:s}=r
  const types=e.map(a=>a.type).join(' ')
  const test=values=>runPython(s.replace(/^(\w+) *=(?!=).*$/gm,(line,key)=>
   Object.hasOwn(values,key)?key+' = '+values[key]:line),inputs)
  const matches=(values,key,value)=>{
   const result=test(values)
   return !result.error&&result.vars[key]===value
  }
  const run=(isik,yaya)=>test({isik:JSON.stringify(isik),yaya:yaya?'True':'False'})
  const scans=e.filter(x=>x.type==='kontrol_et').length
  const rangeFromOne=end=>t.includes('for')&&c.includes('range')&&
   new RegExp('^ *for +\\w+ +in +range *\\( *1 *, *'+end+' *(?:, *1 *)?\\) *:', 'm').test(s)
  const checks=checksFor(id,{v,o,c,t,e,s,test,matches,scans,rangeFromOne,types,run})
  const stepsDone=checks.map(Boolean),passed=!r.error&&stepsDone.every(Boolean)
  const sceneState=sceneFor(id,{v,c,scans,e,passed,error:r.error})
  const animEvents=scene===7&&passed?o.map(speed=>({type:'hiz',value:Number(speed)})):e.slice(0,30)
  const feedback=r.error||(passed?'Tebrikler! '+title+' tamamlandı.':'Birlikte tamamlayalım. '+steps[stepsDone.indexOf(false)])
  return {...r,passed,stepsDone,feedback,animEvents,sceneState}
 }}
})

// Hangi derslerin yükleneceği config.js içindeki PART ayarına göre belirlenir.
const order=PART===1?ORDER[1]:PART===2?ORDER[2]:[...ORDER[1],...ORDER[2]]
export const missions=order.map((id,i)=>({...allMissions.find(m=>m.id===id),code:'DERS '+String(i+1).padStart(2,'0')}))
