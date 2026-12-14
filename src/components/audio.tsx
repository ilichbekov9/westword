import {compareSpeech} from "../lib/practice";
import {listen,recognitionEngine} from "../lib/recognition";
import {useEffect,useRef,useState} from "react";
import {Volume2,Square,Mic,RotateCcw} from "lucide-react";
import {getSpeechRate,setSpeechRate,speakLines,speakText,stopTextSpeech,type SpeechLevel} from "../lib/speech";
import type {Level} from "../lib/course";

export type {SpeechLevel} from "../lib/speech";
export function primeVoice(_text:string,_asTerm=false){}
export function unlockVoice(){}
export function stopSpeech(){stopTextSpeech();if(typeof window!=="undefined")window.dispatchEvent(new Event("westword:stop"))}

export function speak(lines:string[],level:SpeechLevel,slow=false,onLine?:(i:number)=>void,onEnd?:()=>void,customRate?:number,_asTerm=false){
 speakLines(lines,level,customRate??(slow?0.75:getSpeechRate()),onLine,onEnd);
}

export function Sound({text,level="A2",label="",slow=false,ariaLabel,asTerm=false,rate}:{text:string,level?:SpeechLevel,label?:string,slow?:boolean,ariaLabel?:string,asTerm?:boolean,rate?:number}){
 const [active,set]=useState(false);
 const [localRate,setLocalRate]=useState(1);
 const speed=rate??localRate;
 useEffect(()=>{setLocalRate(getSpeechRate());const reset=()=>set(false);window.addEventListener("westword:stop",reset);return()=>window.removeEventListener("westword:stop",reset)},[]);
 return <span className="soundControl"><button type="button" className={label?"secondary":"sound"+(active?" active":"")} title={active?"Остановить":"Прослушать"} aria-label={active?"Остановить":ariaLabel||label||"Прослушать "+text} onClick={()=>{
  if(active){stopSpeech();return}
  set(speakText(text,slow?0.75:speed,()=>set(false)));
 }}>{active?<Square size={16} fill="currentColor"/>:<Volume2 size={19}/>}{label&&(active?'Остановить':label)}</button>{!label&&rate===undefined&&<button type="button" className="soundRate" aria-label={`Скорость озвучки ${speed===1?"1.0":"0.75"}x, переключить`} onClick={()=>{const next=speed===1?0.75:1;setLocalRate(next);setSpeechRate(next)}}>{speed===1?"1.0x":"0.75x"}</button>}</span>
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
