export function runPython(source, inputs=[]) {
  const vars=Object.create(null), output=[], events=[], trace=[], calls=[]
  let line=1, budget=2000, cursor=0, depth=0
  const fail=m=>{throw Error(m)}
  function tick(n=line){line=n;if(--budget<0) fail("2000 adım aşıldı. Döngünün bitiş koşulunu kontrol et.")}

  // Tam sayı değerli ondalık sayılar (1.0, 5.0) ve karmaşık sayılar için küçük sarmalayıcılar.
  class PF{constructor(v){this.v=v}valueOf(){return this.v}}
  class PC{constructor(re,im){this.re=re;this.im=im}}
  const isF=x=>x instanceof PF||(typeof x==="number"&&!Number.isInteger(x))
  const mkF=v=>Number.isInteger(v)?new PF(v):v
  const raw=x=>x instanceof PF?x.v:x
  const truthy=x=>x===null||x===undefined?false:Array.isArray(x)?x.length>0:x instanceof PF?x.v!==0:x instanceof PC?x.re!==0||x.im!==0:!!x
  const eq=(a,b)=>{
    a=raw(a);b=raw(b)
    if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((x,i)=>eq(x,b[i]))
    if(a instanceof PC||b instanceof PC)return a instanceof PC&&b instanceof PC&&a.re===b.re&&a.im===b.im
    if(typeof a==="boolean"&&typeof b==="number")return Number(a)===b
    if(typeof b==="boolean"&&typeof a==="number")return Number(b)===a
    return a===b
  }
  const fmtNum=x=>Number.isInteger(x)&&Math.abs(x)<1e16?x+".0":String(x)
  const fmtC=c=>{
    const im=String(c.im)+"j"
    return c.re===0&&!Object.is(c.re,-0)?im:"("+String(c.re)+(c.im<0||Object.is(c.im,-0)?"-":"+")+String(Math.abs(c.im))+"j)"
  }
  const rep=x=>typeof x==="string"?(x.includes("'")&&!x.includes('"')?'"'+x+'"':"'"+x.replaceAll("'","\\'")+"'"):fmt(x)
  const fmt=x=>x===null?"None":typeof x==="boolean"?x?"True":"False":x instanceof PF?fmtNum(x.v):x instanceof PC?fmtC(x):Array.isArray(x)?"["+x.map(rep).join(", ")+"]":String(x)
  const num=x=>typeof x==="number"||typeof x==="boolean"?Number(x):x instanceof PF?x.v:fail("Bu işlem için sayı gerekli.")
  function checked(x){
    if(typeof x==="string"&&x.length>4096) fail("Metin çok uzun.")
    if(typeof x==="number"&&!Number.isFinite(x)) fail("Geçerli bir sayı kullan.")
    if(x instanceof PF&&!Number.isFinite(x.v)) fail("Geçerli bir sayı kullan.")
    return x
  }
  const seqOf=(x,what)=>typeof x==="string"?Array.from(x):Array.isArray(x)?x:fail(what+" için metin veya liste gerekli.")
  function normIndex(i,n,what){
    i=raw(i)
    if(!Number.isInteger(i))fail("İndeks tam sayı olmalı.")
    const k=i<0?i+n:i
    if(k<0||k>=n)fail(what+" indeksi aralık dışında. İndeks 0'dan başlar, son eleman -1'dir.")
    return k
  }
  function index(obj,i){
    const s=seqOf(obj,"[ ]"),k=normIndex(i,s.length,typeof obj==="string"?"Metin":"Liste")
    return s[k]
  }
  function slice(obj,a,b){
    const s=seqOf(obj,"[ : ]"),n=s.length
    const cut=(v,d)=>{
      if(v==null)return d
      v=raw(v);if(!Number.isInteger(v))fail("Dilim sınırları tam sayı olmalı.")
      return v<0?Math.max(0,v+n):Math.min(v,n)
    }
    const from=cut(a,0),to=cut(b,n),part=from<to?s.slice(from,to):[]
    return typeof obj==="string"?part.join(""):part
  }
  function contains(c,x){
    if(typeof c==="string"){if(typeof x!=="string")fail("in ile metnin içinde yalnızca metin aranır.");return c.includes(x)}
    if(Array.isArray(c))return c.some(y=>eq(x,y))
    return fail("in için metin veya liste gerekli.")
  }
  function compare(c,a,b){
    if(c==="==")return eq(a,b)
    if(c==="!=")return !eq(a,b)
    if(c==="in")return contains(b,a)
    if(c==="not in")return !contains(b,a)
    const x=raw(a),y=raw(b)
    if((typeof x==="string")!==(typeof y==="string")||Array.isArray(x)||Array.isArray(y)||x instanceof PC||y instanceof PC)fail("Bu iki değer karşılaştırılamaz.")
    return c==="<"?x<y:c===">"?x>y:c==="<="?x<=y:x>=y
  }
  function method(obj,name,a){
    tick();calls.push(name)
    const want=(lo,hi=lo)=>{if(a.length<lo||a.length>hi)fail(name+" için argüman sayısını kontrol et.")}
    if(typeof obj==="string"){
      switch(name){
        case "upper":want(0);return obj.toUpperCase()
        case "lower":want(0);return obj.toLowerCase()
        case "strip":want(0);return obj.trim()
        case "replace":
          want(2);if(typeof a[0]!=="string"||typeof a[1]!=="string")fail("replace için iki metin gerekli.")
          return checked(a[0]?obj.split(a[0]).join(a[1]):obj)
        case "split":
          want(0,1);if(a.length&&(typeof a[0]!=="string"||!a[0]))fail("split için boş olmayan bir ayırıcı metin gerekli.")
          return a.length?obj.split(a[0]):obj.trim().split(/\s+/).filter(Boolean)
        case "format":{
          let auto=0
          return checked(obj.replace(/\{(\d*)\}/g,(_,n)=>{
            const k=n===""?auto++:Number(n)
            if(k>=a.length)fail("format için yeterli değer yok.")
            return fmt(a[k])
          }))
        }
      }
    }else if(Array.isArray(obj)){
      switch(name){
        case "append":want(1);obj.push(a[0]);return null
        case "remove":{
          want(1);const k=obj.findIndex(x=>eq(x,a[0]))
          if(k<0)fail("remove: bu değer listede yok.")
          obj.splice(k,1);return null
        }
      }
    }
    return fail((typeof obj==="string"?"Metinler":Array.isArray(obj)?"Listeler":"Bu değer")+" için "+name+"() desteklenmiyor.")
  }
  function call(name,a){
    tick();calls.push(name)
    const [x,y,z]=a
    function size(lo,hi=lo){if(a.length<lo||a.length>hi)fail(name+" için argüman sayısını kontrol et.")}
    if(["gaz","fren","saga_gec","sola_gec","tur_at","kontrol_et","dur"].includes(name)){
      size(0)
      const value=name==="kontrol_et"?[2,4].includes(++cursor):null
      events.push({type:name,value});return value
    }
    switch(name){
      case "print":output.push(checked(a.map(fmt).join(" ")));return null
      case "input":size(0,1);if(!inputs.length)fail("Senaryoda girdi yok.");return String(inputs.shift())
      case "range":{
        size(1,3);if(!a.every(Number.isSafeInteger)||z===0)fail("range için tam sayılar ve sıfırdan farklı adım kullan.")
        const r=[],step=z??1
        for(let i=a.length===1?0:x;step>0?i<(y??x):i>(y??x);i+=step){
          if(r.length>=2000)fail("Aralık çok büyük.");r.push(i)
        }
        return r
      }
      case "str":size(0,1);return a.length?fmt(x):""
      case "bool":size(0,1);return truthy(x)
      case "len":size(1);if(typeof x!=="string"&&!Array.isArray(x))fail("len için metin veya liste gerekli.");return [...x].length
      case "type":size(1);return "<class '"+(x===null?"NoneType":typeof x==="boolean"?"bool":typeof x==="string"?"str":Array.isArray(x)?"list":x instanceof PC?"complex":isF(x)?"float":"int")+"'>"
      case "complex":size(0,2);return new PC(a.length?num(x):0,a.length>1?num(y):0)
      case "abs":{size(1);const r=Math.abs(num(x));return isF(x)?mkF(r):r}
      case "round":{
        size(1,2);let p=10**num(y??0),v=num(x)*p,l=Math.floor(v)
        return (v-l===.5?l+Math.abs(l%2):Math.round(v))/p
      }
      case "min":case "max":if(a.length===1&&Array.isArray(x))a=x
        if(!a.length)fail("Sayı gir.");return Math[name](...a.map(num))
      case "int":case "float":{
        size(0,1);if(!a.length)return name==="int"?0:mkF(0)
        if(x===null||Array.isArray(x)||x instanceof PC)fail(name+" için sayısal bir değer gir.")
        if(typeof x==="string"&&!(name==="int"?/^[+-]?\d+$/:/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i).test(x.trim()))fail(name+" için sayısal bir değer gir.")
        const n=typeof x==="string"?Number(x.trim()):num(x)
        return name==="int"?Math.trunc(n):mkF(n)
      }
      default:fail("Bilinmeyen komut: "+name)
    }
  }
  function complexCalc(a,op,b){
    const c=v=>v instanceof PC?v:new PC(num(v),0)
    const p=c(a),q=c(b)
    if(op==="+")return new PC(p.re+q.re,p.im+q.im)
    if(op==="-")return new PC(p.re-q.re,p.im-q.im)
    if(op==="*")return new PC(p.re*q.re-p.im*q.im,p.re*q.im+p.im*q.re)
    return fail("Karmaşık sayılarla yalnızca +, - ve * kullanılabilir.")
  }
  function calc(a,op,b){
    if(op==="+"&&typeof a==="string"&&typeof b==="string")return checked(a+b)
    if(op==="+"&&Array.isArray(a)&&Array.isArray(b))return [...a,...b]
    if(op==="+"&&(typeof a==="string"||typeof b==="string"))fail("Metinle sayı + ile birleşmez. Sayıyı str() ile metne çevir.")
    if(op==="*"&&(typeof a==="string"||typeof b==="string")){
      if(typeof b==="string")[a,b]=[b,a]
      b=raw(b)
      if(!Number.isInteger(b)||a.length*b>4096)fail("Metin tekrar sayısını kontrol et.")
      return a?a.repeat(Math.max(0,b)):""
    }
    if(a instanceof PC||b instanceof PC)return complexCalc(a,op,b)
    const fl=isF(a)||isF(b)||op==="/"
    const x=num(a),y=num(b)
    if(["/","//","%"].includes(op)&&!y)fail("Sıfıra bölme yapılamaz.")
    const r=op==="+"?x+y:op==="-"?x-y:op==="*"?x*y:op==="/"?x/y:op==="//"?Math.floor(x/y):op==="%"?x-Math.floor(x/y)*y:x**y
    return checked(fl||(op==="**"&&y<0)?mkF(r):r)
  }
  const ident=/^[\p{L}_][\p{L}\d_]*$/u
  function lex(s){
    let tokens=[],re=/\s+|#[^\n]*|f?"(?:\\.|[^"\\])*"|f?'(?:\\.|[^'\\])*'|[\p{L}_][\p{L}_\d]*|(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?[jJ]?|\*\*|\/\/|[=!<>+*/-]=|./gu
    for(const m of s.matchAll(re)){if(m[0][0]==="#")break;if(m[0].trim())tokens.push(m[0])}
    return tokens
  }
  // Recursive descent builds closures so skipped branches have no side effects.
  function expression(t){
    let i=0
    const take=x=>t[i]===x&&++i
    function expect(x){if(!take(x))fail(x+" bekleniyor.")}
    function args(){
      const list=[]
      if(!take(")")){do{list.push(full())}while(take(",")&&t[i]!==")");expect(")")}
      return list
    }
    function base(){
      let k=t[i++]
      if(!k)fail("İfade eksik.")
      if(k==="("){let f=full();expect(")");return f}
      if(k==="["){
        const items=[]
        if(!take("]")){do{items.push(full())}while(take(",")&&t[i]!=="]");expect("]")}
        return ()=>items.map(f=>f())
      }
      if(/^f?['"]/.test(k)&&k.length>=2){
        let s=k.slice(k.startsWith("f")?2:1,-1).replace(/\\(.)/g,(_,c)=>c==="n"?"\n":c==="t"?"\t":c)
        if(!k.startsWith("f"))return ()=>s
        let parts=s.split(/\{([^{}]+)\}/).map((p,j)=>j%2?expression(lex(p)):()=>p)
        return ()=>checked(parts.map(f=>fmt(f())).join(""))
      }
      if(/^\d|^\.\d/.test(k)){
        if(/[jJ]$/.test(k)){const n=Number(k.slice(0,-1));return ()=>new PC(0,n)}
        const n=Number(k)
        return /[.eE]/.test(k)?()=>checked(mkF(n)):()=>checked(n)
      }
      if(["True","False","None"].includes(k))return ()=>k==="None"?null:k==="True"
      if(!ident.test(k))fail("Beklenmeyen işaret: "+k)
      if(take("(")){let a=args();return ()=>checked(call(k,a.map(f=>f())))}
      return ()=>Object.hasOwn(vars,k)?vars[k]:fail(k+" tanımlı değil.")
    }
    function atom(){
      let f=base()
      while(true){
        if(take("[")){
          let a=null,b=null,isSlice=false
          if(t[i]!==":")a=full()
          if(take(":")){
            isSlice=true
            if(t[i]===":")fail("Adımlı dilimleme desteklenmiyor.")
            if(t[i]!=="]")b=full()
          }
          expect("]")
          const obj=f,from=a,to=b
          f=isSlice?()=>slice(obj(),from?.(),to?.()):()=>index(obj(),from())
        }else if(t[i]==="."&&ident.test(t[i+1]||"")){
          i++;const name=t[i++]
          if(!take("("))fail(name+" için ( ) ile çağır.")
          const a=args(),obj=f
          f=()=>checked(method(obj(),name,a.map(g=>g())))
        }else return f
      }
    }
    const rel=["==","!=","<",">","<=",">=","in"]
    const isRel=()=>rel.includes(t[i])||(t[i]==="not"&&t[i+1]==="in")
    function parse(min=1){
      let k=t[i],left
      if(take("not")||take("-")||take("+")){
        let f=parse(k==="not"?3:7)
        left=()=>{
          const v=f()
          if(k==="not")return !truthy(v)
          if(v instanceof PC)return k==="-"?new PC(-v.re,-v.im):v
          const r=num(v)*(k==="-"?-1:1)
          return isF(v)?mkF(r):r
        }
      }else left=atom()
      while(true){
        let op=t[i],p=op==="or"?1:op==="and"?2:isRel()?4:["+","-"].includes(op)?5:["*","/","//","%"].includes(op)?6:op==="**"?8:0
        if(p<min)return left
        let prev=left
        if(p===4){
          let chain=[]
          while(isRel()){let c=t[i]==="not"?(i+=2,"not in"):t[i++];chain.push([c,parse(5)])}
          left=()=>{
            let a=prev()
            for(let [c,f] of chain){
              let b=f()
              if(!compare(c,a,b))return false
              a=b
            }
            return true
          }
        }else{
          i++;let right=parse(p===8?7:p+1)
          left=op==="and"||op==="or"?()=>{const a=prev();return (op==="and")===truthy(a)?right():a}:()=>calc(prev(),op,right())
        }
      }
    }
    // Tek satırlık koşul: değer if koşul else değer
    function full(){
      let f=parse()
      if(take("if")){const c=parse();expect("else");const g=full();return ()=>truthy(c())?f():g()}
      return f
    }
    let f=full()
    if(i<t.length)fail("Beklenmeyen ifade: "+t[i])
    return f
  }
  function splitTop(tokens,sep){
    const out=[[]];let d=0
    for(const x of tokens){
      if(x==="("||x==="[")d++
      else if(x===")"||x==="]")d--
      if(d===0&&x===sep)out.push([]);else out.at(-1).push(x)
    }
    return out
  }
  function target(tk){
    if(tk.length===1&&ident.test(tk[0]))return {name:tk[0]}
    const parts=splitTop(tk,",")
    if(parts.length>1&&parts.every(p=>p.length===1&&ident.test(p[0])))return {names:parts.map(p=>p[0])}
    if(tk.length>=4&&ident.test(tk[0])&&tk[1]==="["&&tk.at(-1)==="]")return {name:tk[0],idx:expression(tk.slice(2,-1))}
    return fail("Değişken adını kontrol et: harf veya _ ile başla, boşluk ve tire kullanma.")
  }
  const AUG=["+=","-=","*=","/="]
  let rows=[],pos=0
  function block(indent,loop=false){
    if(++depth>64)fail("Çok fazla iç içe blok var.")
    let list=[]
    while(pos<rows.length&&rows[pos].indent>=indent){
      let {n,t,indent:d}=rows[pos++];line=n
      if(d!==indent)fail("Girintiyi önceki satırlarla hizala.")
      let [k,op]=t,node={n,k}
      if(["if","elif","else","while","for"].includes(k)){
        if(t.pop()!==":")fail("Satır sonuna : ekle.")
        if(k==="for"){
          if(!ident.test(op||"")||t[2]!=="in")fail("for değişken in range(...) ya da for değişken in liste biçimini kullan.")
          node.key=op
        }
        if(k!=="else")node.test=expression(t.slice(k==="for"?3:1))
        else if(t.length!==1)fail("else koşul almaz.")
        if(!rows[pos]||rows[pos].indent<=indent)fail("Alt satıra girintili kod ekle.")
        node.body=block(rows[pos].indent,loop||k==="while"||k==="for")
        if(k==="elif"||k==="else"){
          let last=list.at(-1)
          if(k==="else"&&(last?.k==="for"||last?.k==="while")&&!last.orelse){last.orelse=node.body;continue}
          if(last?.k!=="if"||last.branches.at(-1)?.k==="else")fail("Önce if kullan.")
          last.branches.push(node);continue
        }
        if(k==="if")node.branches=[]
      }else if(k==="break"||k==="continue"){
        if(!loop||t.length!==1)fail(k+" döngü içinde tek başına kullanılır.")
      }else{
        if(/^\d/.test(k))fail("Değişken adı rakamla başlayamaz.")
        const parts=splitTop(t,"=")
        if(parts.length>1){
          const targets=parts.slice(0,-1).map(target)
          const values=splitTop(parts.at(-1),",").filter((p,j,all)=>p.length||j<all.length-1).map(expression)
          if(!values.length)fail("Atamanın sağ tarafı boş.")
          node.exec=()=>{
            const tuple=values.length>1,val=tuple?values.map(f=>f()):values[0]()
            for(const tg of targets){
              if(tg.names){
                const seq=tuple?val:typeof val==="string"?Array.from(val):Array.isArray(val)?val:fail("Birden çok değişkene atamak için birden çok değer ver: a, b = 1, 2")
                if(seq.length!==tg.names.length)fail(tg.names.length+" değişken var ama "+seq.length+" değer verildi.")
                tg.names.forEach((name,j)=>{vars[name]=seq[j]})
              }else if(tg.idx){
                const list=Object.hasOwn(vars,tg.name)?vars[tg.name]:fail(tg.name+" tanımlı değil.")
                if(typeof list==="string")fail("Metinde tek harf değiştirilemez. Metni yeniden oluştur.")
                if(!Array.isArray(list))fail(tg.name+" bir liste değil.")
                if(tuple)fail("Tek indekse tek değer ata.")
                list[normIndex(tg.idx(),list.length,"Liste")]=val
              }else{
                if(tuple)fail("Birden çok değeri tek değişkene vermek yerine a, b = 1, 2 biçimini kullan.")
                vars[tg.name]=val
              }
            }
          }
        }else if(AUG.includes(op)){
          if(!ident.test(k))fail("Değişken adını kontrol et.")
          let f=expression(t.slice(2))
          node.exec=()=>{
            if(!Object.hasOwn(vars,k))fail(k+" tanımlı değil.")
            vars[k]=calc(vars[k],op[0],f())
          }
        }else node.exec=expression(t)
      }
      list.push(node)
    }
    depth--;return list
  }
  function execute(list){
    for(let node of list){
      let {k,n,test,body}=node;tick(n);trace.push(k)
      if(node.exec)node.exec()
      else if(k==="if"){
        for(let b of [node,...node.branches]){
          tick(b.n)
          if(!b.test||truthy(b.test())){let signal=execute(b.body);if(signal)return signal;break}
        }
      }else if(k==="while"){
        let broke=false
        while((tick(n),truthy(test())))if(execute(body)==="break"){broke=true;break}
        if(!broke&&node.orelse){let signal=execute(node.orelse);if(signal)return signal}
      }else if(k==="for"){
        let seq=test()
        if(typeof seq==="string")seq=Array.from(seq)
        if(!Array.isArray(seq))fail("for için range, liste veya metin kullan.")
        let broke=false
        for(let v of [...seq]){tick(n);vars[node.key]=v;if(execute(body)==="break"){broke=true;break}}
        if(!broke&&node.orelse){let signal=execute(node.orelse);if(signal)return signal}
      }else return k
    }
  }
  let error=""
  try{
    inputs=[...inputs]
    if(source.length>20000)fail("Kodu kısalt.")
    // Üç tırnaklı çok satırlı metinler tek satıra indirilir; satır numaraları korunur.
    const prepared=source.replace(/\r\n/g,"\n").replace(/"""([\s\S]*?)"""|'''([\s\S]*?)'''/g,(m,a,b)=>{
      const body=a??b
      return JSON.stringify(body)+"\n".repeat((body.match(/\n/g)||[]).length)
    })
    prepared.replaceAll("\t","    ").split("\n").forEach((s,i)=>{
      let t=lex(s);if(t.length)rows.push({n:i+1,t,indent:s.length-s.trimStart().length})
    })
    execute(block(0))
  }catch(e){error="Satır "+line+" — "+(e instanceof RangeError?"İfade çok karmaşık.":e.message)}
  return {source,vars,output,events,trace,calls,error}
}
