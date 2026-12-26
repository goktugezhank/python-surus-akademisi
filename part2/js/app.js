import {runPython} from './py_runner.js?v=16'
import {missions,groups} from './missions.js?v=16'
import {vista,scene} from './renderer.js?v=9'
import { getPortraitSVG, getLessonIconSVG } from './portraits.js?v=8'
const $=id=>document.getElementById(id)
import {PART} from './config.js?v=16'
const TOTAL=missions.length,MAX=missions.reduce((s,m)=>s+m.points,0)
const KEY=PART?'surus-part'+PART:'surus1'
const pos=m=>missions.indexOf(m),last=missions[TOTAL-1]
const PART_NAME={0:'',1:'Part 1 · Temeller',2:'Part 2 · Akış Kontrolü'}[PART]||''
if(PART)document.title+=' — '+PART_NAME
const SUBJECT={0:'Python\'u girişten döngülere kadar',1:'Python temellerini, metinleri ve listeleri',2:'koşulları ve döngüleri'}[PART]
document.querySelector('.lede').textContent=TOTAL+' derste '+SUBJECT+' öğren. Yazdığın her satır, aşağıdaki arabayı gerçekten hareket ettirir.'
let state={done:[],codes:{},name:'',gender:'girl',profileDone:false},current,game,filter='Tümü'
try{Object.assign(state,JSON.parse(localStorage.getItem(KEY)))}catch{}
function save(){
 state.score=missions.reduce((sum,m)=>sum+(state.done.includes(m.id)?m.points:0),0)
 $('score').textContent=state.score
 try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}
}
function setMode(mode){
 document.body.dataset.mode=mode
 $('hub').hidden=mode!=='hub';$('cockpit').hidden=mode!=='cockpit';$('crumb').hidden=mode!=='cockpit'
}
// Güzergâh iki bölüme ayrılır. Her bölümün başlığı, ilk dersinin kimliğine bağlanır.
const PARTS=[
 {from:1,title:'Part 1 · Temeller',text:'print, değişkenler, metinler, operatörler, mantık ve listeler'},
 {from:6,title:'Part 2 · Akış Kontrolü',text:'if / elif / else, while ve for döngüleri'}
]
// Bir ders, kendinden önceki tüm dersler tamamlanmışsa açıktır.
const isOpen=m=>missions.slice(0,pos(m)).every(x=>state.done.includes(x.id))
function dashboard(){
 ov?.classList.add('off')
 game?.stop();game=null;setMode('hub')
 const n=state.done.length,p=Math.round(n/TOTAL*100)+'%'
 $('count').textContent=n+' / '+TOTAL+' ders';$('percent').textContent=p;$('bar').style.width=p
 $('resume').textContent=n===0?'İlk derse başla':n===TOTAL?'Dersleri tekrar et':'Sürüşe devam et'
 $('tabs').replaceChildren()
 for(const label of ['Tümü',...groups.filter(g=>missions.some(m=>m.group===g))]){
  const btn=document.createElement('button');btn.textContent=label;btn.setAttribute('role','tab')
  btn.setAttribute('aria-selected',label===filter);btn.className=label===filter?'active':''
  btn.onclick=()=>{filter=label;dashboard()};$('tabs').append(btn)
 }
 $('cards').replaceChildren()
 const next=missions.find(m=>!state.done.includes(m.id))
 for(const m of missions){
  const done=state.done.includes(m.id),li=document.createElement('li'),btn=document.createElement('button'),locked=!isOpen(m)
  li.className='stop'+(done?' done':'')+(m===next?' next':'')+(locked?' locked':'')+(filter!=='Tümü'&&filter!==m.group?' dim':'')
  btn.className='card'
  btn.innerHTML=`<span class="num" aria-hidden="true">${pos(m)+1}</span>
  <span class="icon" aria-hidden="true">${getLessonIconSVG(m.scene)}</span>
  <span class="meta"><span class="tag">${m.group}</span><small>${m.code}</small></span>
  <h3>${m.title}</h3><p>${m.summary}</p>
  <span class="foot"><span>${m.difficulty}</span><b>${m.points} XP</b><strong>${locked?'Kilitli':done?'Tamamlandı':m.id in state.codes?'Devam et':'Başla'}</strong></span>`
  btn.disabled=locked
  const part=PARTS.find(p=>p.from===m.id)
  if(part){
   const h=document.createElement('li');h.className='part'
   h.innerHTML=`<h3>${part.title}</h3><p>${part.text}</p>`;$('cards').append(h)
  }
  btn.onclick=()=>openLesson(m);li.append(btn);$('cards').append(li)
 }
}
const src=$('source')
document.addEventListener('keydown',e=>{
 if(e.key==='F11'&&!$('cockpit').hidden&&document.fullscreenEnabled){e.preventDefault();$('full').click()}
})
function numbers(){
 $('nums').textContent=src.value.split('\n').map((_,i)=>i+1).join('\n')
 $('nums').scrollTop=src.scrollTop
}
function checklist(done=[]){
 $('steps').innerHTML=current.steps.map((s,i)=>'<li class="'+(done[i]?'ok':'')+'">'+s+'</li>').join('')
}
function prepare(){
 game?.stop();game=scene($('road'),$('hud'),current.scene)
 $('feedback').textContent='';$('feedback').className='';$('output').textContent='Kodunu çalıştırınca çıktı burada görünecek.';checklist()
}
const avatar=()=>state.gender==='boy'?'boy':'girl'
function chip(){
 $('player-mini').innerHTML=getPortraitSVG(avatar())
 $('player-label').textContent=state.name.trim()||'Sürücü'
}
let pickG=state.gender
function pickSet(g){
 pickG=g
 for(const k of ['girl','boy'])$('pick-'+k).setAttribute('aria-checked',String(k===g))
}
function playerOpen(){
 $('pick-girl-art').innerHTML=getPortraitSVG('girl');$('pick-boy-art').innerHTML=getPortraitSVG('boy')
 $('player-name').value=state.name;pickSet(state.gender==='boy'?'boy':'girl')
 $('player-dialog').showModal();$('player-name').focus()
}
function playerSave(){
 state.name=$('player-name').value.trim()||'Sürücü';state.gender=pickG;state.profileDone=true
 save();chip()
 if(current&&!ov.classList.contains('off'))dlgShow()
 $('player-dialog').close()
}
$('pick-girl').onclick=()=>pickSet('girl');$('pick-boy').onclick=()=>pickSet('boy')
$('save-player').onclick=playerSave;$('player-btn').onclick=playerOpen
$('player-name').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();playerSave()}}
$('player-dialog').addEventListener('cancel',e=>{if(!state.profileDone)e.preventDefault()})
let dlgI=0
const ov=$('dialogue-overlay')
function dlgShow(){
 const d=current.dialogues[dlgI],n=current.dialogues.length
 const me=d.role==='selin'
 $('dlg-portrait').innerHTML=getPortraitSVG(me?avatar():d.role)
 $('dlg-name').textContent=me?(state.name.trim()||'Sürücü'):d.name;$('dlg-text').textContent=d.text
 $('dlg-step').textContent=(dlgI+1)+' / '+n
 $('dlg-next').textContent=dlgI===n-1?'Göreve başla!':'İleri →'
}
function dlgOpen(){
 if(!current?.dialogues?.length)return
 dlgI=0;dlgShow();ov.classList.remove('off');ov.focus()
}
function dlgClose(){
 if(ov.classList.contains('off'))return
 ov.classList.add('off')
 const t=$('task');t.classList.remove('pulse');void t.offsetWidth;t.classList.add('pulse')
 src.focus()
}
function dlgNext(){dlgI<current.dialogues.length-1?(dlgI++,dlgShow()):dlgClose()}
$('dlg-next').onclick=dlgNext;$('dlg-skip').onclick=dlgClose;$('replay').onclick=dlgOpen
document.addEventListener('keydown',e=>{
 if(ov.classList.contains('off')||$('cockpit').hidden||$('player-dialog').open)return
 if(e.key==='Enter'||e.key===' '){e.preventDefault();dlgNext()}
 else if(e.key==='Escape'){e.preventDefault();dlgClose()}
},true)
function openLesson(m){
 if(!m||!isOpen(m))return
 current=m;state.last=m.id
 $('prev').disabled=m===missions[0]
 setMode('cockpit')
 $('lesson').textContent=m.title
 $('lesson-code').textContent=m.code+' / '+TOTAL
 $('topic-tag').textContent=m.topicTag
 $('objective').textContent=m.objective
 $('hint').textContent=m.hint
 $('guide-text').textContent=m.guide
 $('tips').open=false;$('guide').open=false
 $('inputs').hidden=!m.inputs.length
 $('inputs').textContent=m.inputs.length?'input() şunları alacak: '+m.inputs.join(', '):''
 src.value=state.codes[m.id]??m.starterCode;src.oninput();prepare();window.scrollTo(0,0);dlgOpen()
}
src.oninput=()=>{numbers();state.codes[current.id]=src.value;save()}
src.onscroll=numbers
src.onkeydown=e=>{
 if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();$('run').click()}
 if(e.key!=='Tab')return
 e.preventDefault()
 let a=src.selectionStart,b=src.selectionEnd,start=src.value.lastIndexOf('\n',a-1)+1
 if(!e.shiftKey&&a===b)src.setRangeText('    ',a,b,'end')
 else{
  const old=src.value.slice(start,b),change=l=>e.shiftKey?l.replace(/^ {1,4}/,''):'    '+l
  const value=old.split('\n').map(change).join('\n')
  src.setRangeText(value,start,b);src.setSelectionRange(Math.max(start,a+change(old).length-old.length),start+value.length)
 }
 src.oninput()
}
$('run').onclick=()=>{
 prepare()
 if(matchMedia('(max-width: 1100px)').matches)$('road').scrollIntoView?.({block:'nearest',behavior:'smooth'})
 let r=runPython(src.value,current.inputs),result=current.validate(r)
 $('output').textContent=[...r.output,r.error].join('\n').trimEnd()||'Metin çıktısı yok.'
 checklist(result.stepsDone);game.play(result)
 const f=$('feedback');f.className=result.passed?'success':'error';f.textContent=result.feedback
 if(result.passed){
  if(!state.done.includes(current.id)){state.done.push(current.id);f.textContent+=' +'+current.points+' XP';save()}
  const btn=document.createElement('button');btn.className='primary';btn.textContent=current===last?'Sertifikayı aç':'Sonraki ders'
  btn.onclick=()=>current===last?$('report').click():openLesson(missions[pos(current)+1]);f.append(btn)
 }
}
$('reset').onclick=()=>{src.value=current.starterCode;src.oninput();prepare();src.focus()}
$('back').onclick=dashboard
$('prev').onclick=()=>openLesson(missions[pos(current)-1])
$('resume').onclick=()=>openLesson(missions.find(m=>m.id===state.last&&!state.done.includes(m.id))??missions.find(m=>!state.done.includes(m.id))??missions[0])
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').textContent='F11 kullan'}}
document.onfullscreenchange=()=>$('full').textContent=document.fullscreenElement?'Tam ekrandan çık':'Tam ekran'
$('report').onclick=()=>{
 $('heading').textContent=state.done.length===TOTAL?'Bitirme sertifikası':'İlerleme özeti'
 $('student').value=state.name
 $('stats').textContent=state.done.length+' / '+TOTAL+' ders tamamlandı, '+state.score+' / '+MAX+' XP'
 $('records').innerHTML=missions.map(m=>'<p class="'+(state.done.includes(m.id)?'ok':'')+'"><span>'+m.code+'</span>'+m.title+'<b>'+(state.done.includes(m.id)?'✓':'—')+'</b></p>').join('')
 $('certificate').showModal()
}
$('student').oninput=e=>{state.name=e.target.value;save();chip()}
$('print').onclick=()=>window.print()
$('close').onclick=()=>$('certificate').close()
vista($('vista'));save();dashboard();chip()
if(!state.profileDone)playerOpen()
