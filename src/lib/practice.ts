import {normalize} from './lexicon';
import type {LibraryWord} from './library';
import {offset,type Data} from './store';

export const intervals=[1,3,7,14,30] as const;
export type Grade="again"|"hard"|"easy";
export function nextInterval(d:Data,id:string){
 return intervals[Math.min(4,Math.max(0,Math.floor(Number(d["box."+id])||0)))];
}
// Modified SM-2: grades 1, 3, 5. The requested ladder fixes the dates.
// Ease ranks cards due on the same date instead of multiplying the interval.
export function schedule(d:Data,id:string,grade:Grade,today:string){
 const quality={again:1,hard:3,easy:5}[grade],miss=5-quality;
 const ease=Math.max(1.3,Math.min(3,(Number(d["ease."+id])||2.5)+.1-miss*(.08+miss*.02)));
 const step=Math.max(0,Math.min(5,Number(d["box."+id])||0));
 const days=grade==="again"?0:grade==="hard"?1:nextInterval(d,id);
 return {
   ["box."+id]:grade==="again"?0:grade==="hard"?Math.max(0,step-1):Math.min(5,step+1),
   ["ease."+id]:Number(ease.toFixed(2)),
   ["due."+id]:offset(today,days),
   ...(grade==="again"?{["lapses."+id]:(d["lapses."+id]||0)+1}:{})
 };
}
export function moveToEnd(ids:string[],at:number){
 return [...ids.slice(0,at),...ids.slice(at+1),ids[at]];
}
export function shuffle<T>(arr:T[],seed:number){
 const a=arr.slice();
 for(let i=a.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0; const j=Math.floor(seed/4294967296*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
export const tokens=(s:string)=>s.match(/[a-zA-Z0-9]+(?:[’'-][a-zA-Z0-9]+)*/g)||[];
export function buildPair(w:LibraryWord,n:number){
 const [en,ru]=w.examples[n%w.examples.length];
 if(!w.book)return {en,ru};
 const pieces=en.match(/[^.!?]+[.!?]*[”"]?/g)?.map(s=>s.trim()).filter(s=>tokens(s).length>=2)||[];
 const needle=" "+tokens(w.en).map(normalize).join(" ")+" ";
 const sentence=pieces.find(s=>(" "+tokens(s).map(normalize).join(" ")+" ").includes(needle))||
   (tokens(w.en).length>1?w.en:en);
 return {en:sentence,ru};
}
export function mixedTiles(words:string[],seed:number){
 const ids=shuffle(words.map((_,i)=>i),seed);
 if(ids.every((i,j)=>normalize(words[i])===normalize(words[j])))ids.push(ids.shift()!);
 return ids;
}
export function matchesSentence(words:string[],ids:number[]){
 return ids.length===words.length && new Set(ids).size===words.length &&
  ids.every((i,j)=>words[i]!=null && normalize(words[i])===normalize(words[j]));
}
const expansions:Record<string,string>={
 "i'm":"i am","it's":"it is","you're":"you are","we're":"we are","they're":"they are",
 "what's":"what is","he's":"he is","she's":"she is","that's":"that is","where's":"where is",
 "can't":"can not","cannot":"can not","won't":"will not","don't":"do not","didn't":"did not",
 "isn't":"is not","doesn't":"does not","wasn't":"was not","aren't":"are not","let's":"let us",
 "gonna":"going to","wanna":"want to","gotta":"got to"
};
const numbers="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
function expand(w:string){
 const s=normalize(w);
 return ((Object.hasOwn(expansions,s)&&expansions[s])||(/^\d+$/.test(s)&&numbers[Number(s)])||s.replace(/'ll$/," will").replace(/'ve$/," have").replaceAll("-"," ")).split(" ");
}
// Longest common subsequence. A recognized word cannot match two positions.
export function compareSpeech(target:string,heard:string){
 const words=tokens(target),parts=words.map(expand),a=parts.flat(),b=tokens(heard).flatMap(expand).slice(0,250);
 const grid=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
   grid[i][j]=a[i-1]===b[j-1]?grid[i-1][j-1]+1:Math.max(grid[i-1][j],grid[i][j-1]);
 }
 const ok=new Set<number>();
 for(let i=a.length,j=b.length;i&&j;){
  if(a[i-1]===b[j-1]){ok.add(--i);j--}
  else if(grid[i-1][j]>=grid[i][j-1])i--;else j--;
 }
 let pos=0;
 return words.map((word,i)=>{
   const match=parts[i].every((_,k)=>ok.has(pos+k));pos+=parts[i].length;
   return {word,match};
 });
}
