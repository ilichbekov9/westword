type TranscriptEvent={results:ArrayLike<ArrayLike<{transcript:string}>>};
export type Engine={
 lang:string;continuous:boolean;interimResults:boolean;maxAlternatives:number;
 onresult:((e:TranscriptEvent)=>void)|null;
 onend:(()=>void)|null;
 onerror:((e:{error:string})=>void)|null;
 start:(track?:MediaStreamTrack)=>void;stop:()=>void;abort:()=>void;
};
type Ctor=new()=>Engine;
export function recognitionEngine(){
 if(typeof window==="undefined")return;
 const host=window as Window & {SpeechRecognition?:Ctor;webkitSpeechRecognition?:Ctor};
 return host.SpeechRecognition||host.webkitSpeechRecognition;
}
export function listen(Recognition:Ctor,track:MediaStreamTrack,onText:(t:string)=>void,onFinish:(reason:string)=>void){
 const r=new Recognition();
 r.lang="en-US";r.continuous=false;r.interimResults=true;r.maxAlternatives=1;
 let ended=false,timeout:number|undefined;
 function finish(reason:string){
  if(ended)return;
  ended=true;window.clearTimeout(timeout);
  r.onresult=r.onend=r.onerror=null;
  if(reason==="abort"||reason==="timeout"){try{r.abort()}catch{}}
  if(reason!=="abort")onFinish(reason);
 }
 r.onresult=e=>{
   const t=Array.from(e.results,x=>x[0]?.transcript||"").join(" ").trim();
   if(t)onText(t);
 };
 r.onend=()=>finish("");
 r.onerror=e=>finish(e.error);
 try{r.start(track)}catch{
   try{r.start()}catch{finish("unavailable")}
 }
 return {
  stop(){
   if(ended||timeout!==undefined)return;
   timeout=window.setTimeout(()=>finish("timeout"),2800);
   try{r.stop()}catch{finish("timeout")}
  },
  abort(){finish("abort")}
 };
}
