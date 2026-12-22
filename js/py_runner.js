export function runPython(source, inputs=[]) {
  const vars=Object.create(null), output=[], events=[], trace=[], calls=[]
  let line=1, budget=2000, cursor=0, depth=0
  const fail=m=>{throw Error(m)}
  function tick(n=line){line=n;if(--budget<0) fail("2000 adım aşıldı. Döngünün bitiş koşulunu kontrol et.")}
  const fmt=x=>x===null?"None":typeof x==="boolean"?x?"True":"False":String(x)
  const num=x=>typeof x==="number"||typeof x==="boolean"?Number(x):fail("Bu işlem için sayı gerekli.")
  function checked(x){
    if(typeof x==="string"&&x.length>4096) fail("Metin çok uzun.")
    if(typeof x==="number"&&!Number.isFinite(x)) fail("Geçerli bir sayı kullan.")
    return x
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
      case "bool":size(0,1);return !!x
      case "len":size(1);if(typeof x!=="string"&&!Array.isArray(x))fail("len için metin veya aralık gerekli.");return [...x].length
      case "abs":size(1);return Math.abs(num(x))
      case "round":{
        size(1,2);let p=10**num(y??0),v=num(x)*p,l=Math.floor(v)
        return (v-l===.5?l+Math.abs(l%2):Math.round(v))/p
      }
      case "min":case "max":if(a.length===1&&Array.isArray(x))a=x
        if(!a.length)fail("Sayı gir.");return Math[name](...a.map(num))
      case "int":case "float":
        size(0,1);if(!a.length)return 0
        if(x===null||Array.isArray(x)||typeof x==="string"&&!(name==="int"?/^[+-]?\d+$/:/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i).test(x.trim()))fail(name+" için sayısal bir değer gir.")
        return name==="int"?Math.trunc(Number(x)):Number(x)
      default:fail("Bilinmeyen komut: "+name)
    }
  }
  function calc(a,op,b){
    if(op==="+"&&typeof a==="string"&&typeof b==="string")return checked(a+b)
    if(op==="*"&&(typeof a==="string"||typeof b==="string")){
      if(typeof b==="string")[a,b]=[b,a]
      if(!Number.isInteger(b)||a.length*b>4096)fail("Metin tekrar sayısını kontrol et.")
      return a?a.repeat(Math.max(0,b)):""
    }
    a=num(a);b=num(b)
    if(["/","//","%"].includes(op)&&!b)fail("Sıfıra bölme yapılamaz.")
    return checked(op==="+"?a+b:op==="-"?a-b:op==="*"?a*b:op==="/"?a/b:op==="//"?Math.floor(a/b):op==="%"?a-Math.floor(a/b)*b:a**b)
  }
  const ident=/^[\p{L}_][\p{L}\d_]*$/u
  function lex(s){
    let tokens=[],re=/\s+|#[^\n]*|f?"(?:\\.|[^"\\])*"|f?'(?:\\.|[^'\\])*'|[\p{L}_][\p{L}_\d]*|(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?|\*\*|\/\/|[=!<>+*/-]=|./gu
    for(const m of s.matchAll(re)){if(m[0][0]==="#")break;if(m[0].trim())tokens.push(m[0])}
    return tokens
  }
  // Recursive descent builds closures so skipped branches have no side effects.
  function expression(t){
    let i=0
    const take=x=>t[i]===x&&++i
    function expect(x){if(!take(x))fail(x+" bekleniyor.")}
    function atom(){
      let k=t[i++]
      if(!k)fail("İfade eksik.")
      if(k==="("){let f=parse();expect(")");return f}
      if(/^f?['"]/.test(k)&&k.length>=2){
        let s=k.slice(k.startsWith("f")?2:1,-1).replace(/\\(.)/g,(_,c)=>c==="n"?"\n":c==="t"?"\t":c)
        if(!k.startsWith("f"))return ()=>s
        let parts=s.split(/\{([^{}]+)\}/).map((p,j)=>j%2?expression(lex(p)):()=>p)
        return ()=>checked(parts.map(f=>fmt(f())).join(""))
      }
      if(/^\d|^\.\d/.test(k))return ()=>checked(Number(k))
      if(["True","False","None"].includes(k))return ()=>k==="None"?null:k==="True"
      if(!ident.test(k))fail("Beklenmeyen işaret: "+k)
      if(take("(")){
        let args=[]
        if(!take(")")){do{args.push(parse())}while(take(",")&&t[i]!==")");expect(")")}
        return ()=>checked(call(k,args.map(f=>f())))
      }
      return ()=>Object.hasOwn(vars,k)?vars[k]:fail(k+" tanımlı değil.")
    }
    function parse(min=1){
      let k=t[i],left
      if(take("not")||take("-")||take("+")){
        let f=parse(k==="not"?3:7)
        left=()=>k==="not"?!f():(k==="-"?-1:1)*num(f())
      }else left=atom()
      const comparisons=["==","!=","<",">","<=",">="]
      while(true){
        let op=t[i],p=op==="or"?1:op==="and"?2:comparisons.includes(op)?4:["+","-"].includes(op)?5:["*","/","//","%"].includes(op)?6:op==="**"?8:0
        if(p<min)return left
        let prev=left
        if(p===4){
          let chain=[]
          while(comparisons.includes(t[i]))chain.push([t[i++],parse(5)])
          left=()=>{
            let a=prev()
            for(let [c,f] of chain){
              let b=f()
              if(!(c==="=="?a===b:c==="!="?a!==b:c==="<"?a<b:c===">"?a>b:c==="<="?a<=b:a>=b))return false
              a=b
            }
            return true
          }
        }else{
          i++;let right=parse(p===8?7:p+1)
          left=()=>op==="and"?prev()&&right():op==="or"?prev()||right():calc(prev(),op,right())
        }
      }
    }
    let f=parse()
    if(i<t.length)fail("Beklenmeyen ifade: "+t[i])
    return f
  }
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
          if(!ident.test(op||"")||t[2]!=="in")fail("for i in range(...) biçimini kullan.")
          node.key=op
        }
        if(k!=="else")node.test=expression(t.slice(k==="for"?3:1))
        else if(t.length!==1)fail("else koşul almaz.")
        if(!rows[pos]||rows[pos].indent<=indent)fail("Alt satıra girintili kod ekle.")
        node.body=block(rows[pos].indent,loop||k==="while"||k==="for")
        if(k==="elif"||k==="else"){
          let last=list.at(-1)
          if(last?.k!=="if"||last.branches.at(-1)?.k==="else")fail("Önce if kullan.")
          last.branches.push(node);continue
        }
        if(k==="if")node.branches=[]
      }else if(k==="break"||k==="continue"){
        if(!loop||t.length!==1)fail(k+" döngü içinde tek başına kullanılır.")
      }else if(["=","+=","-=","*=","/="].includes(op)){
        if(!ident.test(k))fail("Değişken adını kontrol et.")
        let f=expression(t.slice(2))
        node.exec=()=>{vars[k]=op==="="?f():calc(vars[k],op[0],f())}
      }else node.exec=expression(t)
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
          if(!b.test||b.test()){let signal=execute(b.body);if(signal)return signal;break}
        }
      }else if(k==="while"){
        while((tick(n),test()))if(execute(body)==="break")break
      }else if(k==="for"){
        let range=test()
        if(!Array.isArray(range))fail("range kullan.")
        for(let v of range){tick(n);vars[node.key]=v;if(execute(body)==="break")break}
      }else return k
    }
  }
  let error=""
  try{
    inputs=[...inputs]
    if(source.length>20000)fail("Kodu kısalt.")
    source.replaceAll("\t","    ").split(/\r?\n/).forEach((s,i)=>{
      let t=lex(s);if(t.length)rows.push({n:i+1,t,indent:s.length-s.trimStart().length})
    })
    execute(block(0))
  }catch(e){error="Satır "+line+" — "+(e instanceof RangeError?"İfade çok karmaşık.":e.message)}
  return {source,vars,output,events,trace,calls,error}
}
