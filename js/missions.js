import {runPython} from './py_runner.js'
export const groups=['Giriş','Operatörler & Mantık','Koşullar','Döngüler']
const data = [
{
  "title": "Garaj Kapısı Açılıyor",
  "topicTag": "print",
  "g": 0,
  "summary": "Kırmızı çizgili spor arabayı garajdan çıkar.",
  "first": "Kornaya iki kere bastım. Kapı açılmadı ama üst kattaki amca uyandı.",
  "second": "Şifreyi ekrana yazdıralım. Kapı “Motor hazır!” mesajını bekliyor.",
  "objective": "print ile kapıya Motor hazır! mesajını gönder.",
  "steps": [
    "print ile “Motor hazır!” yazdır."
  ],
  "starterCode": "# Mesajı tırnak içine al\n",
  "answer": "print(\"Motor hazır!\")",
  "hint": "print(\"Merhaba\") örneğindeki mesajı değiştir."
},
{
  "title": "Yedek Lastik Krizi!",
  "topicTag": "Değişkenler",
  "g": 0,
  "summary": "Lastikçiye bir sokak kala lastiğin patladı!",
  "first": "Pısss! Şu sese bak. Lastikçi tabelasını görünce bizimki kendini bıraktı.",
  "second": "Arabaya bir ad verip hızı sıfırla. Yedeği True yapınca bagajdan nasıl fırladığına bak!",
  "objective": "model, hiz ve yedek_lastik için sırasıyla metin, sayı ve mantıksal değer kullan.",
  "steps": [
    "model için tırnak içinde bir ad seç.",
    "hiz = 0 yaz. Sayıyı tırnaksız kullan.",
    "yedek_lastik = True yaz. T büyük olsun."
  ],
  "starterCode": "# Üç satır yaz. İlkine örnek: model = \"Boncuk\"\n# Sonra hiz = 0 ve ayrı satırda yedek_lastik = True yaz.\n",
  "answer": "model = \"Boncuk\"\nhiz = 0\nyedek_lastik = True",
  "hint": "Metni tırnak içine al. 0 ve True için tırnak kullanma."
},
{
  "title": "Polis Bey Kenara Çekti",
  "topicTag": "input & int",
  "g": 0,
  "summary": "Polis Bey’in tabela sınavını geç.",
  "first": "Merhaba! Ekip arabasının yanındaki tabelada kaç yazıyor? Sarı taksi “elli” dedi, ben sayı istiyorum.",
  "second": "Tabela bize “50” metnini gönderiyor. int ile tırnaklardan kurtulalım!",
  "objective": "Otomatik gelen girdiyi tam sayıya çevirip hiz_siniri içinde sakla.",
  "steps": [
    "input() ile 50 girdisini oku.",
    "Okuduğun değeri int() ile sayıya çevirip hiz_siniri değişkenine ata."
  ],
  "starterCode": "# 50 otomatik gelecek. Elle yazmana gerek yok.\n",
  "answer": "hiz_siniri = int(input())",
  "hint": "İçten dışa oku. Önce input(), sonra int(input()).",
  "inputs": [
    "50"
  ]
},
{
  "title": "Yakıt Hesabı",
  "topicTag": "Operatörler",
  "g": 1,
  "summary": "Benzinlikte kalan yakıtı hesapla.",
  "first": "Mavi kamyonun deposu bizim garaj kadar! Bizimkinde yola çıkarken 20 litre vardı.",
  "second": "Şehir turuna 12 litre gitti. Fişin arkasına hesap yapma, Python var!",
  "objective": "Harcanan litreyi başlangıç miktarından çıkar ve kalanı yazdır.",
  "steps": [
    "depo = 20 ve harcanan = 12 değerlerini koru.",
    "kalan = depo - harcanan ile farkı bul.",
    "print(kalan) ile sonucu yazdır."
  ],
  "starterCode": "depo = 20\nharcanan = 12\n",
  "answer": "kalan = depo - harcanan\nprint(kalan)",
  "hint": "Çıkarma için eksi işaretini kullan. Sonuç 8 olmalı."
},
{
  "title": "Yağmurlu Radar Yolu",
  "topicTag": "Karşılaştırma & Mantık",
  "g": 1,
  "summary": "Radarın iki koşulunu bir araya getir.",
  "first": "Yağmur bitti, silecekler hâlâ alkış tutuyor. Öndeki SUV kaç metre uzakta?",
  "second": "30 metre! Oyundaki radar en az 20 metre mesafe ve yağmursuz hava istiyor.",
  "objective": "İki koşul da sağlanıyorsa guvenli değeri True olsun.",
  "steps": [
    "mesafe = 30 ve yagmur = False değerlerini koru.",
    "guvenli için mesafe >= 20 koşulunu kullan.",
    "Aynı koşula and not yagmur ekle."
  ],
  "starterCode": "mesafe = 30\nyagmur = False\n",
  "answer": "guvenli = mesafe >= 20 and not yagmur",
  "hint": "and iki koşulu birleştirir. not yagmur yağmur yok demek."
},
{
  "title": "Kavşak & Trafik Işığı",
  "topicTag": "if / elif / else",
  "g": 2,
  "summary": "Üç renk için üç farklı komut yaz.",
  "first": "Kavşakta prova var! Ben ışıkları değiştireceğim, sen hem kararı söyle hem arabayı yönet.",
  "second": "Sarı taksiye bakma, o hep sarı. Trafik ışığını izle! Üç rengi de deneyeceğiz.",
  "objective": "if, elif ve else ile her renk için mesajı yazdırıp ilgili komutu çağır.",
  "steps": [
    "isik için \"kırmızı\", \"sarı\" veya \"yeşil\" seç.",
    "if ile kırmızıda DUR yazdır ve dur() çağır.",
    "elif ile sarıda YAVAŞLA yazdır ve fren() çağır.",
    "else ile yeşilde GEÇ yazdır ve gaz() çağır."
  ],
  "starterCode": "isik = \"kırmızı\"\n# if isik == \"kırmızı\": ile başla\n",
  "answer": "if isik == \"kırmızı\":\n    print(\"DUR\")\n    dur()\nelif isik == \"sarı\":\n    print(\"YAVAŞLA\")\n    fren()\nelse:\n    print(\"GEÇ\")\n    gaz()",
  "hint": "if, elif ve else satırlarını hizala. İçlerini dört boşluk girintile."
},
{
  "title": "Isınma Turu",
  "topicTag": "while",
  "g": 3,
  "summary": "Dört adımda 40’a ulaş.",
  "first": "Motor daha uyanamadı. İlk turda bana “beş dakika daha” dedi.",
  "second": "Dükkânların önünden geçerken her turda hıza 10 ekle. Bakalım gösterge 40’ta duracak mı?",
  "objective": "Hız 40’tan küçükken artır ve her yeni değeri yazdır.",
  "steps": [
    "hiz = 0 ile başla ve while hiz < 40: yaz.",
    "Döngüde hiz += 10 ile 40’a ulaş.",
    "Her artıştan sonra print(hiz) ile 10, 20, 30, 40 yazdır."
  ],
  "starterCode": "hiz = 0\n",
  "answer": "while hiz < 40:\n    hiz += 10\n    print(hiz)",
  "hint": "hiz += 10 satırını döngünün içine yaz."
},
{
  "title": "Koni Taraması",
  "topicTag": "for + range",
  "g": 3,
  "summary": "Beş noktadaki gizli konileri say.",
  "first": "Turuncu koniler saklambaç oynuyor. Biri bariyerin arkasına saklanmış, şapkası görünüyor!",
  "second": "Sensörün adı kontrol_et(). Koni görünce True döndürüyor. Aynı noktayı iki kere tarama!",
  "objective": "Her noktayı bir kez tara ve bulduğun konilerin toplamını en sonda yazdır.",
  "steps": [
    "for ve range ile 1’den 5’e kadar ilerle.",
    "Her noktada kontrol_et() çağır.",
    "True gelince toplam değerini 1 artır. Döngü bitince toplamı yazdır."
  ],
  "starterCode": "toplam = 0\n",
  "answer": "for i in range(1, 6):\n    if kontrol_et():\n        toplam += 1\nprint(toplam)",
  "hint": "range(1, 6) beş tur sürer. Döngüde if kontrol_et(): yaz. Altına toplam += 1 ekle. print(toplam) en solda olsun."
},
{
  "title": "Final Şehir Rallisi",
  "topicTag": "for + if",
  "g": 3,
  "summary": "Altı etapta şehir kupasını kap!",
  "first": "Fırının önünde start, meydanda finiş! Kupayı göremedim ama içinden simit kokusu geliyor.",
  "second": "Kupayı ben doldurdum! 2. ve 5. etapta bariyerler yolu daraltıyor. Simitleri dökmeden gel!",
  "objective": "Altı etabı sırayla geç. 2 ve 5’te fren yap, diğerlerinde gaz ver.",
  "steps": [
    "for ile 1’den 6’ya kadar ilerle.",
    "if ile 2. ve 5. adımlarda fren() çağır.",
    "Diğer adımlarda gaz() çağır."
  ],
  "starterCode": "# Altı adımlık parkur\n",
  "answer": "for i in range(1, 7):\n    if i == 2 or i == 5:\n        fren()\n    else:\n        gaz()",
  "hint": "for i in range(1, 7): içinde if i == 2 or i == 5: kullan. Diğer adımlar için else: yaz."
}
]

export const missions = data.map(({title, topicTag, g, summary, first, second, objective, steps, starterCode, answer, hint, inputs = []}, index) => {
 const id=index+1
 return {id,title,topicTag,group:groups[g],summary,difficulty:id<=5?'Kolay':'Orta',
 dialogues:[
  {role:id===3||id===6?'polis':'kadir',name:id===3||id===6?'Polis Bey':'Usta Kadir',text:first},
  {role:id===3?'kadir':'selin',name:id===3?'Usta Kadir':'Selin',text:second}
 ],objective,steps,starterCode,solutionCode:starterCode+answer,hint,inputs,scenePreset:id,code:'DERS 0'+id,points:id===9?150:100,
 validate(r){
  const {vars:v,output:o,calls:c,trace:t,events:e,source:s}=r
  const types=e.map(a=>a.type).join(' ')
  const test=values=>runPython(s.replace(/^(\w+) *=(?!=).*$/gm,(line,key)=>
   Object.hasOwn(values,key)?key+' = '+values[key]:line))
  const matches=(values,key,value)=>{
   const result=test(values)
   return !result.error&&result.vars[key]===value
  }
  const scans=e.filter(x=>x.type==='kontrol_et').length
  const rangeFromOne=end=>t.includes('for')&&c.includes('range')&&
   new RegExp('^ *for +\\w+ +in +range *\\( *1 *, *'+end+' *(?:, *1 *)?\\) *:', 'm').test(s)
  let checks
  switch(id){
   case 1:checks=[o.some(line=>line.trim()==='Motor hazır!')];break
   case 2:checks=[typeof v.model==='string'&&v.model.trim(),v.hiz===0,v.yedek_lastik===true];break
   case 3:checks=[c.includes('input'),c.includes('int')&&v.hiz_siniri===50&&runPython(s,['55']).vars.hiz_siniri===55];break
   case 4:checks=[v.depo===20&&v.harcanan===12,v.kalan===8&&matches({depo:18},'kalan',6)&&matches({harcanan:10},'kalan',10),o.includes('8')&&test({depo:18}).output.includes('6')];break
   case 5:checks=[v.mesafe===30&&v.yagmur===false,
    matches({mesafe:19},'guvenli',false)&&matches({mesafe:20},'guvenli',true),
    v.guvenli===true&&matches({yagmur:'True'},'guvenli',false)];break
   case 6:{
    const colors=['kırmızı','sarı','yeşil']
    checks=[colors.includes(v.isik),...colors.map((color,i)=>{
     const a=test({isik:JSON.stringify(color)})
     return !a.error&&a.trace.includes('if')&&a.output.join('').trim()===['DUR','YAVAŞLA','GEÇ'][i]&&
      a.events.length===1&&a.events[0].type===['dur','fren','gaz'][i]
    })]
    break
   }
   case 7:checks=[t.includes('while')&&/^hiz *= *0 *(?:#.*)?$/m.test(s),v.hiz===40,o.join(' ')==='10 20 30 40'];break
   case 8:checks=[rangeFromOne(6),scans===5,t.includes('if')&&v.toplam===2&&o.join(' ')==='2'&&test({toplam:3}).output.at(-1)==='5'];break
   case 9:checks=[rangeFromOne(7),t.filter(k=>k==='if').length===6&&e[1]?.type==='fren'&&e[4]?.type==='fren',types==='gaz fren gaz gaz fren gaz']
  }
  const stepsDone=checks.map(Boolean),passed=!r.error&&stepsDone.every(Boolean)
  const sceneState=[
   {doorOpen:passed},
   {spareTire:v.yedek_lastik===true,tireFixed:passed},
   {policeMood:passed?'happy':c.includes('input')?'warn':'wait'},
   {fuelLeft:v.kalan},
   {safe:Boolean(v.guvenli)},
   {lightColor:v.isik,policeMood:passed?'happy':'warn'},
   {speed:v.hiz},
   {scanStep:scans},
   {rallyStep:e.length}
  ][index]
  const animEvents=id===7&&passed?o.map(speed=>({type:'hiz',value:Number(speed)})):e.slice(0,30)
  const feedback=r.error||(passed?'Tebrikler! '+title+' tamamlandı.':'Birlikte tamamlayalım. '+steps[stepsDone.indexOf(false)])
  return {...r,passed,stepsDone,feedback,animEvents,sceneState}
 }}
})
