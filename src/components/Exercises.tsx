import {useMemo} from "react";
import {RotateCcw,Check,RefreshCw,Brain,Smile,CircleCheck} from "lucide-react";
import {Sound,type SpeechLevel} from "./audio";
import {speakText} from "../lib/speech";
import {tokens,mixedTiles,matchesSentence,nextInterval,type Grade} from "../lib/practice";
import {count,type Data} from "../lib/store";

type PuzzleProps={
 pair:{en:string;ru:string};level:SpeechLevel;seed:number;built:number[];
 change:(ids:number[])=>void;answer? :string;right:boolean;
 check:(value:boolean)=>void;context:boolean;
};
export function Puzzle({pair,level,seed,built,change,answer,right,check,context}:PuzzleProps){
 const words=useMemo(()=>tokens(pair.en),[pair.en]);
 const order=useMemo(()=>mixedTiles(words,seed),[words,seed]);
 const complete=built.length===words.length;
 return <div className="puzzle">
  <div className="buildPrompt">
   <small>{context?"Найди порядок слов по контексту из книги":"Передай смысл по-английски"}</small>
   <h3>{pair.ru}</h3>
  </div>
  <div className="tileHeading"><span>Твоя фраза · {built.length} из {words.length}</span>
    {!answer&&<button className="textbtn" disabled={!built.length} onClick={()=>change([])}><RotateCcw size={15}/>Очистить</button>}
  </div>
  <div className={"tileTray"+(answer?(right?" isRight":" isMiss"):"")} aria-live="polite">
   {!built.length&&<small>Нажимай на слова внизу по порядку</small>}
   {built.map(i=><button key={i} lang="en" disabled={!!answer} aria-label={"Убрать "+words[i]} onClick={()=>change(built.filter(k=>k!==i))}>{words[i]}</button>)}
  </div>
  {!answer?<><div className="tileBank" role="group" aria-label="Слова для фразы">
    {order.map(i=><button key={i} disabled={built.includes(i)} lang="en" onClick={()=>{speakText(words[i]);change([...built,i])}}>{words[i]}</button>)}
   </div><small>Нажми на слово в своей фразе, чтобы вернуть его вниз.</small>
   <button className="primary checkBuild" disabled={!complete} onClick={()=>check(matchesSentence(words,built))}><Check size={18}/>Проверить фразу</button>
  </>:<div className={"result"+(right?"":" miss")} role="status">
    <strong>{right?<><CircleCheck size={18}/> Верно!</>:"Сравни порядок слов с образцом"}</strong>
    <div className="line"><Sound text={pair.en} level={level} ariaLabel="Прослушать фразу"/><b lang="en">{pair.en}</b></div>
    {!right&&<small>Задание добавлено в ошибки.</small>}
  </div>}
 </div>;
}
export function Ratings({d,id,rate}:{d:Data;id:string;rate:(grade:Grade)=>void}){
 const days=nextInterval(d,id);
 return <div className="ratings">
   <b>Как запомнилось?</b>
   <div className="gradeGrid">
    <button onClick={()=>rate("again")}><RefreshCw size={18}/><b>Не помню</b><small>Ещё в этом занятии</small></button>
    <button onClick={()=>rate("hard")}><Brain size={18}/><b>Сложно</b><small>Завтра</small></button>
    <button onClick={()=>rate("easy")}><Smile size={18}/><b>Легко</b><small>{days===1?"Завтра":"Через "+count(days,"день","дня","дней")}</small></button>
   </div>
 </div>;
}
