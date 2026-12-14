import {compareSpeech} from "../lib/practice";
import {listen,recognitionEngine} from "../lib/recognition";
import { useEffect,useRef,useState } from "react";
import {Volume2,Square,Mic,RotateCcw} from "lucide-react";
import {course,type Level} from "../lib/course";
import {gta,scenes} from "../lib/extras";
import {books,termKeys,normalize} from "../lib/lexicon";

export type SpeechLevel = Level | "A1";
type Clip=[string,number];
const index=new Map<string,Clip>();
function catalog(name:string,lines:string[]){
 lines.forEach((s,i)=>index.set(s,[name,i]));
}
for(const [key,series] of Object.entries(course))series.forEach((list,i)=>catalog(key+"-"+i,list.flatMap(w=>[w.en,...w.examples.map(p=>p[0])])));
catalog("gta",gta.flatMap(g=>[g.en,g.example]));
scenes.forEach((s,i)=>catalog("dialog-"+i,s.lines.map(p=>p[0])));
books.forEach(b=>catalog("book-"+b.id,b.pages.flat().map(p=>p.en)));
const wordClips=new Map<string,Clip>();
// Previous recordings and saved word IDs retain their original indices.
termKeys.forEach((key,i)=>{
 const base=i<682;
 const n=base?i:i-682;
 wordClips.set(key,[(base?"words-":"term-")+Math.floor(n/40),n%40]);
});
// Ready packs are synchronous so audio.play() can run in the tap itself.
const packed=new Map<string,ArrayBuffer>();
const memo=new Map<string,Promise<ArrayBuffer>>();
let bytes=0;
function loadPack(name:string){
 const ready=packed.get(name);
 if(ready){packed.delete(name);packed.set(name,ready);return Promise.resolve(ready)}
 const cached=memo.get(name);
 if(cached)return cached;

 // Only keep a complete pack with a valid offset table. A stale response
 // after an interruption gets one fresh request before device speech takes over.
 async function download(cache:RequestCache){
   const res=await fetch("/voices/"+name+".bin?v=2",{cache});
   if(!res.ok)throw new Error("нет звука");
   const data=await res.arrayBuffer(),view=new DataView(data);
   const first=view.getUint32(0,true);
   if(first<8||first%4||first>=data.byteLength||view.getUint32(first-4,true)!==data.byteLength||view.getUint8(first)!==255)throw new Error("запись неполная");
   return data;
 }
 const promise=download("default").catch(()=>download("reload")).then(data=>{
   while(packed.size && bytes+data.byteLength>20*1024*1024){
     const oldest=packed.keys().next().value!;
     bytes-=packed.get(oldest)!.byteLength;packed.delete(oldest);
   }
   packed.set(name,data);bytes+=data.byteLength;return data;
 }).finally(()=>memo.delete(name));
 memo.set(name,promise);
 return promise;
}
function locate(s:string,asTerm=false){
 const term=wordClips.get(normalize(s));
 return asTerm?term||index.get(s):index.get(s)||term;
}
function getClip(s:string,asTerm=false){
 const pos=locate(s,asTerm);
 if(!pos)throw new Error("нет записи");
 const [name,n]=pos;
 const ready=packed.get(name);
 return ready?slice(ready):loadPack(name).then(slice);
 function slice(data:ArrayBuffer){
 const view=new DataView(data),a=view.getUint32(n*4,true),b=view.getUint32((n+1)*4,true);
 if(!a||b<=a||b>data.byteLength)throw new Error("нет записи");
 return data.slice(a,b);
 }
}
// Recording packs are optional; Web Speech is used directly until packs are shipped.
export function primeVoice(_text:string,_asTerm=false){}
let generation=0;
let player:HTMLAudioElement|undefined,url="";
let ctx:AudioContext|undefined, source:AudioBufferSourceNode|undefined;
export function unlockVoice(){
 if(typeof window==="undefined")return;
 try{
   const AC=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
   if(!AC)return;
   if(!ctx||ctx.state==="closed")ctx=new AC();
   if(ctx.state!=="running")void ctx.resume().catch(()=>{});
   const silent=ctx.createBufferSource();
   silent.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
   silent.connect(ctx.destination);
   silent.onended=()=>silent.disconnect();
   silent.start(0);
 }catch{}
}
function stopPlayer(){
 if(player){player.onended=null;player.onerror=null;player.pause()}
 if(source){source.onended=null;try{source.stop()}catch{}source.disconnect();source=undefined}
 if(url)URL.revokeObjectURL(url);
 url="";
}
export function stopSpeech(){
 generation++;
 stopPlayer();
 if(typeof window!=="undefined"){
  if(window.speechSynthesis?.speaking||window.speechSynthesis?.pending)window.speechSynthesis.cancel();
  window.dispatchEvent(new Event("westword:stop"));
 }
}
export function speak(lines:string[],level:SpeechLevel,slow=false,onLine?:(i:number)=>void,onEnd?:()=>void,customRate?:number,asTerm=false){
 stopSpeech();
 const token=generation;
 const current=()=>token===generation;
 const speed=customRate??(slow?.77:1);
 unlockVoice();
 function failed(){
   if(!current())return;
   stopPlayer();
   window.dispatchEvent(new Event("westword:noaudio"));
   onEnd?.();
 }
 function fallback(i:number,advance:()=>void){
   if(!current())return;
   const synth=window.speechSynthesis;
   if(!synth||!window.SpeechSynthesisUtterance){failed();return}
   const u=new SpeechSynthesisUtterance(lines[i]);
   const voices=synth.getVoices().filter(v=>/^en[-_]US/i.test(v.lang));
   const quality=(v:SpeechSynthesisVoice)=>/premium|natural|enhanced|neural/i.test(v.name)?3:/Samantha|Ava|Google US English|Jenny|Aaron|Evan|Alex|Aria/i.test(v.name)?2:1;
   voices.sort((a,b)=>quality(b)-quality(a));
   u.lang="en-US";
   if(voices.length)u.voice=voices[i%Math.min(voices.length,2)];
   u.rate=speed*({A1:.87,A2:.92,B1:.97,B2:1}[level]);
   u.onend=advance;u.onerror=failed;
   try{synth.speak(u)}catch{failed()}
 }
 async function next(i:number){
   if(!current())return;
   if(i===lines.length){onEnd?.();return}
   onLine?.(i);
   let finished=false;
   const advance=()=>{
     if(!current()||finished)return;
     finished=true;
     stopPlayer();
     if(i===lines.length-1)onEnd?.();
     else window.setTimeout(()=>void next(i+1),290);
   };
   let data:ArrayBuffer;
   try{const clip=getClip(lines[i],asTerm);data=clip instanceof ArrayBuffer?clip:await clip}catch{fallback(i,advance);return}
   if(!current())return;
   let retried=false;
   const retry=async()=>{
    if(!current()||finished||retried)return;
    retried=true;stopPlayer();
    try{
     if(!ctx||ctx.state!=="running")throw Error();
     const decoded=await ctx.decodeAudioData(data.slice(0));
     if(!current()||finished)return;
     source=ctx.createBufferSource();
     source.buffer=decoded;
     source.playbackRate.value=speed;
     source.connect(ctx.destination);
     source.onended=advance;
     source.start();
    }catch{fallback(i,advance)}
   };
   try{
     const audio=player??=new Audio();
     url=URL.createObjectURL(new Blob([data],{type:"audio/mpeg"}));
     audio.src=url;
     audio.defaultPlaybackRate=speed;
     audio.playbackRate=speed;
     audio.preservesPitch=true;
     audio.onended=advance;
     audio.onerror=()=>void retry();
     await audio.play();
   }catch{await retry()}
 }
 void next(0);
}
export function Sound({text,level="A2",label="",slow=false,ariaLabel,asTerm=false,rate}:{text:string,level?:SpeechLevel,label?:string,slow?:boolean,ariaLabel?:string,asTerm?:boolean,rate?:number}){
 const [active,set]=useState(false);
 useEffect(()=>{const reset=()=>set(false);window.addEventListener("westword:stop",reset);return()=>window.removeEventListener("westword:stop",reset)},[]);
 return <button type="button" className={label?"secondary":"sound"+(active?" active":"")} title={active?"Остановить":"Прослушать"} aria-label={active?"Остановить":ariaLabel||label||"Прослушать "+text} onClick={()=>{
  if(active){stopSpeech();return}
  speak([text],level,slow,()=>set(true),()=>set(false),rate,asTerm)
 }}>{active?<Square size={16} fill="currentColor"/>:<Volume2 size={19}/>}{label&&(active?'Остановить':label)}</button>
}
export function Recorder({target}:{target?:string}){
 const rec=useRef<MediaRecorder|null>(null),alive=useRef(false),url=useRef(""),timer=useRef<number|undefined>(undefined);
 const recognition=useRef<ReturnType<typeof listen>|null>(null),run=useRef(0);
 const [phase,change]=useState("idle"),[clip,setClip]=useState("");
 const [heard,setHeard]=useState(""),[status,setStatus]=useState("");
 const [capable,setCapable]=useState(false),[check,setCheck]=useState(true);
 const result=target&&heard?compareSpeech(target,heard):[];
 function stop(){
   window.clearTimeout(timer.current);
   recognition.current?.stop();
   if(rec.current?.state==="recording")rec.current.stop();
 }
 useEffect(()=>{
   alive.current=true;setCapable(!!recognitionEngine());
   const pause=()=>{if(document.hidden)stop()};
   document.addEventListener("visibilitychange",pause);
   return()=>{
    document.removeEventListener("visibilitychange",pause);
    alive.current=false;run.current++;recognition.current?.abort();stop();
    rec.current?.stream.getTracks().forEach(t=>t.stop());
    if(url.current)URL.revokeObjectURL(url.current);
   };
 },[]);
 async function start(){
   stopSpeech();change("wait");recognition.current?.abort();
   const id=++run.current,valid=()=>alive.current&&id===run.current;
   setStatus("");setHeard("");setClip("");
   if(url.current){URL.revokeObjectURL(url.current);url.current=""}
   let stream:MediaStream|undefined;
   try{
     if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia)throw Error();
     stream=await navigator.mediaDevices.getUserMedia({audio:true});
     if(!valid()){stream.getTracks().forEach(t=>t.stop());return}
     const r=new MediaRecorder(stream);rec.current=r;
     const parts:Blob[]=[];
     r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
     r.onerror=()=>{recognition.current?.abort();r.stream.getTracks().forEach(t=>t.stop());if(valid())change("error")};
     r.onstop=()=>{
       recognition.current?.stop();
       r.stream.getTracks().forEach(t=>t.stop());
       if(!valid())return;
       if(!parts.length){change("error");return}
       url.current=URL.createObjectURL(new Blob(parts,{type:r.mimeType||parts[0].type}));
       setClip(url.current);change("idle");
     };
     r.start();change("recording");timer.current=window.setTimeout(stop,30000);
     const Engine=recognitionEngine();
     if(target&&check&&Engine){
       setStatus("waiting");
       try{
        recognition.current=listen(Engine,stream.getAudioTracks()[0],
          t=>{if(valid())setHeard(t)},reason=>{if(valid())setStatus(reason||"done")});
       }catch{setStatus("unavailable")}
     }
   }catch{stream?.getTracks().forEach(t=>t.stop());if(valid())change("error")}
 }
 return <div className="recorder">
   <button className={"secondary"+(phase==="recording"?" recording":"")} onClick={phase==="recording"?stop:start} disabled={phase==="wait"}>
    {phase==="recording"?<Square size={17} fill="currentColor"/>:clip?<RotateCcw size={18}/>:<Mic size={19}/>}
    {phase==="recording"?"Остановить запись":phase==="wait"?"Ждём доступ…":clip?"Записать заново":"Записать себя"}
   </button>
   {clip&&phase==="idle"&&<audio src={clip} controls onPlay={stopSpeech}/>}
   {target&&phase==="idle"&&clip&&<div className="speechResult" role="status">
    {status==="waiting"&&<small>Сверяю с образцом…</small>}
    {result.length>0?<><strong>Совпало слов — {result.filter(t=>t.match).length} из {result.length}</strong>
     <p lang="en">{result.map((t,i)=><span key={i} className={t.match?"said":"unsaid"} aria-label={t.word+(t.match?" — совпало":" — не распознано")}>{t.word}</span>)}</p>
     <small>Распознано <b lang="en">{heard}</b></small>
     <small>Зелёным отмечены совпадения, подчёркнутые слова стоит повторить. Сравниваем слова и их порядок, без оценки акцента.</small>
    </>:status&&status!=="waiting"?<small>Речь не удалось распознать. Прослушай запись и сравни с образцом.</small>:null}
   </div>}
   {target&&capable&&phase!=="recording"&&<label className="speechConsent">
    <input type="checkbox" checked={check} onChange={e=>setCheck(e.target.checked)}/>
    <span>Сверять речь с образцом{check&&<small>Браузер может передавать голос службе распознавания.</small>}</span>
   </label>}
   <small>{phase==="error"?"Микрофон недоступен. Разреши запись в браузере или просто ответь вслух.":phase==="recording"?"Говори по-английски. Запись остановится через 30 секунд.":target&&!capable?"В этом браузере доступна запись без распознавания. Сравни её с примером на слух.":"До 30 секунд. Запись доступна только в этом задании."}</small>
 </div>;
}
