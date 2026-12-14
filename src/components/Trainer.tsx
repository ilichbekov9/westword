"use client";
import {useState,useEffect,useRef,useMemo} from 'react';
import {Shelf,ResumeReading,ReadingProgress} from "./Reader";
import {books,type Book,normalize} from "../lib/lexicon";
import {LibraryBig, BookOpen, House, Layers, Gamepad2,Lightbulb,Blocks,ChartNoAxesColumnIncreasing, ChevronDown, Check, CircleCheck, CalendarDays, Clock3, Play, Search, X, RotateCcw, CircleAlert, BookOpenCheck, Headphones, Square, MessagesSquare, Mic, Eye, EyeOff, Bookmark, GraduationCap, ListRestart, RefreshCw, ChevronRight} from "lucide-react";
import {Level,levels,words,course,index as lessonIndex,lessonTitle,total} from "../lib/course";
import {gta,scenes} from "../lib/extras";
import {useProgress,Data,dateKey,offset,displayDate,count} from "../lib/store";
import {Recorder,Sound,speak,stopSpeech,primeVoice,unlockVoice} from "./audio";
import {speakText} from "../lib/speech";
import {libraryWords,type LibraryWord,fromReading} from "../lib/library";
import {buildPair,shuffle,moveToEnd,schedule,type Grade,tokens} from "../lib/practice";
import {Puzzle,Ratings} from "./Exercises";
import {AIChat,AISettings,ExplainButton} from "./AIChat";
import {WordTasks} from "./WordTasks";
import tips from "../lib/tips.json";
const notes:Record<string,string>=tips;
type Lexicon=Record<string,LibraryWord>;
const clean=(s:string)=>normalize(s).trim().replaceAll("ё","е");
const entryFrom=(index:Lexicon)=>(id:string)=>isGta(id)?gta[Number(id.split(".")[1])]:index[id];
function preloadWord(w:LibraryWord){
  primeVoice(w.en,!!w.book);
  for(const [line] of w.examples)primeVoice(line);
}

const tabs=[
 {id:"home",title:"Сегодня",icon:House},
 {id:"vocab",title:"Словарь",icon:BookOpen},
 {id:"practice",title:"Практика",icon:Layers},
 {id:"read",title:"Чтение",icon:LibraryBig},
 {id:"chat",title:"ИИ-чат",icon:MessagesSquare},
 {id:"progress",title:"Прогресс",icon:ChartNoAxesColumnIncreasing}
];
const modes=[
 {id:"speak",title:"Говорение",time:"3 мин",icon:Mic},
 {id:"listen",title:"Аудирование",time:"4 мин",icon:Headphones},
 {id:"dialog",title:"Диалоги",time:"5 мин",icon:MessagesSquare},
 {id:"review",title:"Повторение",time:"3 мин",icon:RefreshCw},
] as const;
const names={build:"Собери фразу из слов",learn:"Слова дня",card:"Карточка слова",listen:"Аудирование",speak:"Говорение",quiz:"Проверка слов",review:"Повторение",errors:"Работа над ошибками",slang:"Сленг из GTA",scene:"Мини-диалог"};
type Mode=keyof typeof names;
type Flow={mode:Mode,ids:string[],at:number,stage?:"quiz"|"build",built?:number[],format?:"build"|"choice",attempt?:number,assemble?:Record<string,number>,answer?:string,score?:number,day?:number,done?:boolean,seed:number,replay?:Record<string,number>};
const isGta=(id:string)=>id.startsWith("gta.");
const numWords=(n:number)=>count(n,"слово","слова","слов");
const numErrors=(n:number)=>count(n,"ошибка","ошибки","ошибок");
function Fire(){return <svg width="23" height="26" viewBox="0 0 24 28" aria-hidden><path d="M13 1c.3 6-5 7-5 12-2-1-3-3-3-5C1 13 0 17 2.8 22A11 11 0 0 0 23 17c0-6-4-12-10-16Z" fill="#FF7838"/><path d="M12 12c1 4-5 5-5 9a5.4 5.4 0 0 0 10.8 0c0-3-2.5-6-5.8-9Z" fill="#FFD05C"/></svg>}
export default function Trainer(){
 const {ready,data:d,storageError,patch}=useProgress();
 const fromBooks=useMemo(()=>libraryWords(d),[d]);
 const index=useMemo<Lexicon>(()=>({...lessonIndex,...Object.fromEntries(fromBooks.map(w=>[w.id,w]))}),[fromBooks]);
 const entry=entryFrom(index);
 const [readingNow,setReadingNow]=useState<Book>();
 const [today,setToday]=useState(()=>dateKey());
 const [tab,setTab]=useState("home"),[catalog,setCatalog]=useState<"dialog"|"review"|null>(null);
 const [menu,setMenu]=useState(false),[flow,setFlow]=useState<Flow|null>(null),[toast,tell]=useState("");
 const [query,search]=useState(""),[filter,select]=useState("Все"),[onlySlang,starred]=useState(false);
 const notice=useRef<number|undefined>(undefined), levelBox=useRef<HTMLDivElement>(null);
 function message(t:string){window.clearTimeout(notice.current);tell(t);notice.current=window.setTimeout(()=>tell(""),4200)}
 const level:Level=levels.includes(d.level)?d.level:"A2";
 const days:string[]=d["days."+level]||[];
 const more=days.length<total && !days.includes(today);
 const day=Math.max(0,Math.min(total-1,more?days.length:days.length-1));
 const list=course[level][day],lessonKey="learn."+level+"."+day;
 const doneKey=(l:Level,n:number)=>"finished."+l+"."+n;
 const learned=(id:string)=>!!d["known."+id];
 const todayCount=list.filter(w=>learned(w.id)).length;
 const completed=!!d[doneKey(level,day)];
 const missed=Object.keys(d).filter(k=>k.startsWith("error.")&&d[k]&&entry(k.slice(6))).map(k=>k.slice(6));
 const lessons=words.filter(w=>w.day<((d["days."+w.level]||[]).length)||learned(w.id)||(w.level===level&&w.day<=day));
 const available:LibraryWord[]=[...fromBooks,...lessons];
 const known=available.filter(w=>learned(w.id));
 const previous=available.filter(w=>w.book||w.level!==level||w.day!==day||completed||d["due."+w.id]);
 const due=previous.filter(w=>!d["due."+w.id]||d["due."+w.id]<=today)
  .sort((a,b)=>String(d["due."+a.id]||"").localeCompare(d["due."+b.id]||"") ||
    (d["ease."+a.id]||2.5)-(d["ease."+b.id]||2.5));
 const upcoming=previous.map(w=>d["due."+w.id] as string).filter(t=>t>today).sort()[0];
 const reviewSet=(due.length?due:previous.length?previous:list).slice(0,10).map(w=>w.id);
 let streak=0;const last=d["active."+today]?0:1;
 while(streak<3660&&d["active."+offset(today,-streak-last)])streak++;
 const daysDone=Object.keys(d).filter(k=>k.startsWith('finished.')&&d[k]).length;
 function active(up:Data={}){patch({["active."+today]:true,...up})}
 function mark(id:string){
   const state=!learned(id);
   active({["known."+id]:state||null,["due."+id]:state?offset(today,1):null,["box."+id]:null});
   if(!flow)message(state?"Отмечено как выученное":"Слово вернулось в изучение");
 }
 function goto(t:string,category:"dialog"|"review"|null=null){
   if(t==="read"||location.hash.startsWith("#reading")){
     window.history.replaceState(window.history.state,"",location.pathname+location.search+(t==="read"?"#reading":""));
   }
   stopSpeech();setFlow(null);setMenu(false);setTab(t);setCatalog(category);select("Все");search("");starred(false);
   window.scrollTo({top:0,behavior:'instant'});
 }
 useEffect(()=>{
   function readLink(){
     if(location.hash==="#reading"||location.hash.startsWith("#reading/")){
       setTab("read");
       setReadingNow(books.find(b=>location.hash==="#reading/"+b.id));
     }
   }
   readLink();
   window.addEventListener("hashchange",readLink);
   const onFocus=()=>setToday(dateKey());
   window.speechSynthesis?.getVoices();
   function noAudio(){message("Не удалось воспроизвести звук. Проверь подключение и попробуй ещё раз.")}
   const tt=window.setInterval(onFocus,60000);
   function click(e:MouseEvent){if(!levelBox.current?.contains(e.target as Node))setMenu(false)}
   const esc=(e:KeyboardEvent)=>{if(e.key==="Escape")setMenu(false)};
   window.addEventListener("focus",onFocus);window.addEventListener("westword:noaudio",noAudio);
   window.addEventListener("click",click);window.addEventListener("keydown",esc);
   return()=>{window.removeEventListener("hashchange",readLink);window.clearInterval(tt);window.removeEventListener("focus",onFocus);window.removeEventListener("westword:noaudio",noAudio);window.removeEventListener("click",click);window.removeEventListener("keydown",esc)};
 },[]);
 useEffect(()=>{if(ready&&more)patch({["days."+level]:[...days,today]})},[ready,level,today,more]);
 useEffect(()=>{
   if(!ready)return;
   if(tab==="home"||tab==="practice")list.forEach(preloadWord);
   if(tab==="gta")gta.forEach(g=>{primeVoice(g.en);primeVoice(g.example)});
 },[ready,list,tab]);
 function valid(f:Flow|undefined):f is Flow{
   if(!f||!Array.isArray(f.ids)||f.ids.length===0||f.done)return false;
   if(f.mode==="scene")return !!scenes[+f.ids[0]]?.lines[f.at];
   return f.at>=0&&f.at<f.ids.length&&f.ids.every(id=>!!entry(id));
 }
 function saveKey(f:Flow){
   if(f.mode==="learn")return "learn."+index[f.ids[0]].level+"."+f.day;
   return "save."+level+"."+f.mode+(f.mode==="scene"?"."+f.ids[0]:"");
 }
 function close(){stopSpeech();setFlow(null);tell("")}
 function update(f:Flow,extra:Data={},practice=true){
   if(flow?.at!==f.at||flow?.mode!==f.mode||f.stage!==flow?.stage||f.done)stopSpeech();
   setFlow(f);
   const up:Data={...extra};
   if(f.mode!=="card"){
     const key=saveKey(f);
     up[key]=f.done?null:f;
     if(!f.done)up["resume."+(f.mode==="learn"?index[f.ids[0]].level:level)]=key;
     else if(d["resume."+level]===key)up["resume."+level]=null;
   }
   if(practice)active(up);else if(Object.keys(up).length)patch(up);
 }
 function start(mode:Mode,ids:string[]=list.map(w=>w.id),n=day,reset=false){
   if(!ids.length)return;
   unlockVoice();
   let f:Flow={mode,ids,at:0,day:n,seed:Math.floor(Math.random()*10000000)};
   if(mode==="errors"){
     f.assemble=Object.fromEntries(ids.filter(id=>typeof d["error."+id]?.build==="number").map(id=>[id,d["error."+id].build]));
     f.replay=Object.fromEntries(ids.filter(id=>typeof d["error."+id]?.sample==="number").map(id=>[id,d["error."+id].sample]));
   }
   const old:Flow=d[saveKey(f)];
   if(!reset&&valid(old)&&(!["listen","speak","build"].includes(mode)||old.day===n)&&
    (mode!=="errors"||old.ids.some(id=>missed.includes(id))))f=old;
   else if(["slang","quiz","errors","listen","build"].includes(mode))f.ids=shuffle(ids,f.seed);
   if(f.ids.length)update(f,{},false);
 }
 const pending:Flow|undefined=d[d["resume."+level]];
 const resume=valid(pending)?pending:undefined;
 const removed=flow?.ids.some(id=>fromReading(id)&&!index[id]);
 useEffect(()=>{
   if(removed){close();message("Список слов изменился. Открой тренировку заново.")}
 },[removed]);
 function practica(id:typeof modes[number]["id"]){
   if(id==="review"||id==="dialog")goto("practice",id);
   else start(id);
 }
 const dailyTitle=lessonTitle(level,day);
 const history:{l:Level,date:string,i:number}[]=levels.flatMap(l=>(d["days."+l]||[]).map((date:string,i:number)=>({l,date,i}))).sort((a,b)=>b.date.localeCompare(a.date));
 function row(w:LibraryWord){
   return <div className="wordrow" key={w.id}>
     <Sound text={w.en} level={w.level} asTerm={!!w.book}/>
     <button className="wordtext" onClick={()=>{start("card",[w.id],w.day,true);speakText(w.en)}}><b lang="en">{w.en}{w.book&&<small className="bookOrigin"><BookOpen size={13}/>{w.book.title}</small>}</b>{w.ipa&&<span className="ipa">/{w.ipa}/</span>}<span className="meaning">{w.ru}</span></button>
     <Mark checked={learned(w.id)} onClick={()=>mark(w.id)}/>
     <ExplainButton text={`${w.en} — ${w.ru}`}/>
   </div>
 }
 function bookReview(items:LibraryWord[]){
   const byDue=items.slice().sort((a,b)=>String(d["due."+a.id]||"").localeCompare(d["due."+b.id]||""));
   start("review",byDue.slice(0,10).map(w=>w.id),day,true);
 }
 function practiceCards(){
   return <div className="practiceGrid">{modes.map(m=>
   <button className={"tile "+m.id} key={m.id} onClick={()=>practica(m.id)}>
    <div><h3>{m.title}</h3><span>{(m.id==="review"&&due.length)?numWords(due.length):<><Clock3 size={15}/>{m.time}</>}</span></div><m.icon className="tileIllustration" aria-hidden/>
   </button>)}</div>
 }
 function mistakes(){
  return <button className="option" disabled={!missed.length} onClick={()=>start("errors",missed)}><span className="disc salmon"><ListRestart/></span><span><b>Работа над ошибками</b><small>{missed.length?numErrors(missed.length)+" для повторения":"Ошибок пока нет"}</small></span>{missed.length>0&&<ChevronRight/>}</button>
 }
 function night(banner=false){return <div className={'night'+(banner||tab==="practice"?' big':'')}>
   <div className="gameIcon"><Gamepad2 size={24}/></div>
   <h2>Сленг из GTA</h2>
   <p>{banner?"Разбери фразы из игры и похожие выражения из живой речи.":"Разговорные фразы и сленг"}</p>
   <button className="glass" onClick={()=>banner?start("slang",gta.map(g=>g.id)):goto("gta")}>{banner?"Проверить себя":"Изучать фразы"}</button>
  </div>}
 function activity(){
 const dow=(new Date(today+'T12:00:00Z').getUTCDay()+6)%7;
 return <div className="week">{["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map((label,i)=>{
   const day=offset(today,i-dow);
   return <div key={day} className={(d["active."+day]?"worked ":"")+(today===day?"now":"")}><small>{label}</small><span>{d["active."+day]?<Check size={17}/>:Number(day.slice(-2))}</span></div>
 })}</div>
 }
 function saved(){
   if(!resume||resume.done||(resume.mode==="learn"&&resume.day===day&&tab==="home"))return null;
   return <button className="resume" onClick={()=>{unlockVoice();update(resume,{},false)}}><span><Play fill="currentColor" size={16}/>Продолжить</span><span>{names[resume.mode]} · {resume.mode==="scene"?scenes[+resume.ids[0]].title:((["learn","speak","listen","build"].includes(resume.mode)?"урок "+((resume.day||0)+1)+" · ":"")+(resume.at+1)+" из "+resume.ids.length)}</span></button>
 }
 const needle=clean(query);
 const filtered=tab!=="vocab"?[]:available.filter(w=>(filter==="Все"||filter==="Из книг"&&w.book||filter==="Выученные"&&learned(w.id)||filter==="Изучаю"&&!learned(w.id)||filter==="С ошибками"&&missed.includes(w.id))&&(!needle||clean([w.en,w.ru,w.book?.title,...w.examples.flat()].join(" ")).includes(needle)));
 const tracks=levels.filter(l=>!d["days."+l]||d["days."+l].length<total);
 const header=<header><div className="frame top">
  <button onClick={()=>goto("home")} className="brand"><img src="/favicon.svg" alt="" width={41} height={41}/>Westword</button>
  <nav>{tabs.map(({id,icon:Icon,title})=><button key={id} aria-current={id===tab||id==="practice"&&tab==="gta"?"page":undefined} onClick={()=>goto(id)}><Icon size={20}/>{title}</button>)}</nav>
  <div className="tools">
    <button className="streak" title="Дни подряд" aria-label={"Дни подряд — "+streak} onClick={()=>goto("progress")}><Fire/>{streak}</button>
    <div ref={levelBox} className="levels"><button className="level" aria-label={"Уровень "+level+". Сменить уровень"} aria-expanded={menu} onClick={()=>setMenu(!menu)}><i><s/><s/><s/></i>{level}<ChevronDown size={16}/></button>
    {menu&&<div className="menu"><h4>Уровень уроков</h4>{levels.map((l,i)=><button key={l} onClick={()=>{patch({level:l});goto("home")}}><b>{l}</b>{["Базовый","Средний","Выше среднего"][i]}{level===l&&<Check size={17}/>}</button>)}<small>У каждого уровня свои слова и диалоги. Уровень книг можно выбрать в разделе «Чтение».</small></div>}
    </div>
  </div>
 </div></header>;
 return <>
 {header}
 {!ready?<div className="loader" role="status" aria-label="Загружаем урок"/>:
 <main className="frame">
 {storageError&&<div className="storageWarning" role="alert">Браузер не смог сохранить прогресс. Пока страница открыта, можно продолжать. Проверь разрешение на хранение данных и свободное место.</div>}
 {tab==="home"&&<>
   <div className="sectionhead welcome"><h1>Сегодня</h1><span><CalendarDays size={18}/>{displayDate(today,true)}</span></div>
   <div className="hero">
    <div className="herotext">
     <div className="lessonmeta"><span><BookOpen size={17}/>Урок {day+1}</span><span><Clock3 size={17}/>10 мин</span></div>
     <h2>{dailyTitle}</h2>
     <p>5 новых слов <i/> 25 примеров</p>
     <button className="primary" onClick={()=>start("learn")}><Play size={17} fill="currentColor"/>{d[lessonKey]?"Продолжить урок":completed?"Пройти ещё раз":"Начать урок"}</button>
    </div>
   </div>
   {saved()}
   <ResumeReading d={d} open={b=>{goto("read");setReadingNow(b)}}/>
   {day===total-1&&completed&&<div className="box endlevel"><h3>Ты дошёл до конца уровня {level}</h3><p>{tracks.length?"Выбери следующий уровень вверху, чтобы получить новые слова.":"Все наборы открыты. Закрепи слова в разделе «Повторение»."}</p></div>}
   <section><div className="sectionhead"><h2>Практика</h2>{missed.length>0&&<button className="textbtn accent" onClick={()=>start("errors",missed)}><RotateCcw size={16}/>{numErrors(missed.length)}</button>}</div>{practiceCards()}</section>
   <section className="columns">
    <div><div className="sectionhead"><h2>Слова дня <span className="counter">{todayCount} / 5</span></h2><button className="textbtn" onClick={()=>goto("vocab")}>Весь словарь <ChevronRight size={16}/></button></div>
     <div className="box list">{list.map(row)}</div></div>
    <aside><div className="sectionhead"><h2>Твой прогресс</h2></div>
      <div className="box miniStats"><div className="statline"><div><strong>{known.length}</strong><small>Слов выучено</small></div><div><strong>{daysDone}</strong><small>Уроков пройдено</small></div></div>{activity()}</div>
      {night()}
    </aside>
   </section>
   <WordTasks/>
 </>}
 {tab==="read"&&<Shelf review={()=>bookReview(fromBooks)} {...{level,d,patch,active}} openNow={readingNow} onOpened={()=>setReadingNow(undefined)}/>}
 {tab==="chat"&&<AIChat/>}
 {tab==="vocab"&&<>
  <div className="sectionhead welcome"><h1>Словарь</h1><span>{numWords(available.length)}</span></div>
  <div className="search"><Search size={21}/><input type="search" aria-label="Поиск по словарю" value={query} onChange={e=>search(e.target.value)} placeholder="Найти слово или перевод"/></div>
  <div className="chips">{["Все","Из книг","Изучаю","Выученные","С ошибками"].map(q=><button key={q} className={filter===q?"chosen":""} aria-pressed={filter===q} onClick={()=>select(q)}>{q}{q==="Из книг"&&fromBooks.length>0?" · "+fromBooks.length:""}</button>)}</div>
  {filter==="Из книг"&&filtered.length>0&&<div className="bookPractice"><span>Повторяй сохранённые слова и фразы в контексте.</span><button className="secondary" onClick={()=>bookReview(filtered)}><RefreshCw size={17}/>Повторить из книг</button></div>}
  {filtered.length>0?<><div className="box list">{filtered.map(row)}</div><div className="actions"><button className="primary" onClick={()=>start("quiz",filtered.map(w=>w.id),day,true)}>Проверить себя</button></div></>:<div className="box empty"><BookOpen/><h3>{query?"Ничего не нашлось":"Здесь пока нет слов"}</h3><p>{filter==="Из книг"?"Открой книгу, нажми на слово и сохрани его или целую фразу.":filter==="Выученные"?"Нажми «Выучил» рядом со знакомым словом.":"Попробуй другой фильтр или вернись к уроку."}</p></div>}
 </>}
 {tab==="practice"&&<>
  <div className="sectionhead welcome"><h1>{catalog==="review"?"Повторение":catalog==="dialog"?"Мини-диалоги":"Практика"}</h1>{catalog&&<button className="textbtn" onClick={()=>goto("practice")}>Вся практика</button>}</div>
  {!catalog&&<><div className="practiceBanner">{night()}</div>{practiceCards()}{saved()}</>}
  {catalog!=="dialog"&&<button className="puzzleLink" onClick={()=>start("build")}>
    <span className="disc"><Blocks size={23}/></span>
    <span><b>Собери фразу из слов</b><small>5 предложений из урока · {level}</small></span>
    <span className="sampleTiles" aria-hidden><i>Are</i><i>you</i><i>free?</i></span>
    <ChevronRight size={21}/>
  </button>}
  {catalog!=="dialog"&&<section><div className="sectionhead"><h2>Закрепи слова</h2></div>
   <div className="options">
    {mistakes()}
    <button className="option" onClick={()=>start("review",reviewSet)}><span className="disc"><RefreshCw/></span><span><b>{valid(d["save."+level+".review"])?"Продолжить повторение":due.length?"Пора повторить":previous.length?"Повторить сейчас":"Повторить слова дня"}</b><small>{due.length?numWords(due.length)+" · до 10 за раз":upcoming?"Следующее повторение — "+displayDate(upcoming):"Слова из уроков и книг"}</small></span><ChevronRight/></button>
    <button className="option" onClick={()=>start("quiz",list.map(w=>w.id),day,true)}><span className="disc blue"><BookOpenCheck/></span><span><b>Проверить слова дня</b><small>Выбери верный перевод</small></span><ChevronRight/></button>
   </div>
   {catalog==="review"&&<p className="hint">«Не помню» вернёт карточку в конце занятия. «Сложно» отложит её до завтра. С оценкой «Легко» интервал вырастет от 1 до 3, 7, 14 и 30 дней.</p>}
   </section>}
  {catalog!=="review"&&<section><div className="sectionhead"><h2>Разговоры в США</h2><span>{level}</span></div>
   <div className="options scenes">{scenes.map((s,i)=>s.level===level&&<button className="option" key={i} onClick={()=>start("scene",[String(i)])}><span className="disc violet"><MessagesSquare/></span><span><b>{s.title}</b><small>{d["save."+level+".scene."+i]?"Продолжить диалог":s.topic}</small></span>{d["dialog."+i]?<CircleCheck className="green"/>:<ChevronRight/>}</button>)}</div></section>}

 </>}
 {tab==="gta"&&<>
   <div className="sectionhead welcome"><h1>GTA-сленг</h1><button className="textbtn" onClick={()=>goto("practice")}>К практике</button></div>{night(true)}
   <div className="chips">{["Все фразы","Сохранённые"].map((v,i)=><button key={i} onClick={()=>starred(!!i)} className={onlySlang===!!i?"chosen":""}>{v}</button>)}</div>
   <div className="gtaGrid">{gta.filter(g=>!onlySlang||d["star."+g.id]).map(g=><article className="box slang" key={g.id}><div className="sectionhead"><span className={"register"+(g.register.toLowerCase().includes("грубо")?" rough":"")}>{g.register}</span><button className="iconbtn" aria-label={d["star."+g.id]?"Убрать из сохранённых":"Сохранить фразу"} onClick={()=>patch({["star."+g.id]:!d["star."+g.id]})}><Bookmark fill={d["star."+g.id]?"currentColor":"none"}/></button></div>
     <h3><Sound text={g.en} level={level}/>{g.en}</h3><b>{g.ru}</b><p>{g.note}</p>
     <div className="line"><Sound text={g.example} level={level}/><span lang="en">{g.example}<small lang="ru">{g.translation}</small></span></div>
    </article>)}</div>
   {onlySlang&&!gta.some(g=>d["star."+g.id])&&<div className="empty box"><Bookmark/><h3>Сохрани первую фразу</h3><p>Нажми на значок закладки в карточке.</p></div>}
 </>}
 {tab==="progress"&&<>
  <div className="sectionhead welcome"><h1>Твой прогресс</h1></div>
  {!storageError&&<p className="guestNote">Гостевой режим · Прогресс хранится в этом браузере. При очистке данных сайта он удалится.</p>}
  <div className="stats">
   <div className="box"><Fire/><strong>{streak}</strong>Дней подряд</div>
   <div className="box"><BookOpen/><strong>{known.length}</strong>Слов выучено</div>
   <div className="box"><GraduationCap/><strong>{daysDone}</strong>Уроков пройдено</div>
   <div className="box"><CircleAlert/><strong>{missed.length}</strong>Ошибок осталось</div>
  </div>
  <section className="columns"><div className="box panel"><h3>Цель на сегодня</h3><div className="biggoal">{todayCount} из 5 слов</div><div className="bar"><i style={{width:todayCount*20+'%'}}/></div><p className="hint">Отметь знакомые слова в уроке. Чтобы засчитать урок, пройди проверку после пятого слова.</p></div>
   <div className="box panel"><h3>Эта неделя</h3>{activity()}</div></section>
  {saved()}
  <ReadingProgress d={d} go={()=>goto("read")}/>
  <AISettings/>
  <section><div className="sectionhead"><h2>История уроков</h2></div><div className="options">{history.map(({l,date,i})=><button key={l+i} className="option" onClick={()=>{if(level!==l){patch({level:l});goto("home")}start("learn",course[l][i].map(w=>w.id),i)}}><span className="disc">{l}</span><span><b>{lessonTitle(l,i)}</b><small>{displayDate(date)} · Урок {i+1} · {d[doneKey(l,i)]?"Пройден":d["learn."+l+"."+i]?"Продолжить":"Открыть"}</small></span>{d[doneKey(l,i)]?<CircleCheck className="green"/>:<ChevronRight/>}</button>)}</div></section>
 </>}
 </main>}
 {flow&&!removed&&<Session key={flow.mode+flow.seed} {...{flow,d,index,update,close,level,today,learned,mark,missed,start}}/>}
 {toast&&!flow&&<div role="status" className="toast">{toast}</div>}
 {flow&&toast&&<ModalNotice text={toast}/>}
 </>
}
function Mark({checked,onClick}:{checked:boolean,onClick:()=>void}){
 return <button className={"mark"+(checked?" marked":"")} onClick={onClick} aria-label={checked?"Убрать отметку «Выучил»":"Выучил"} aria-pressed={checked}><span>{checked&&<Check size={14} strokeWidth={3}/>}</span>Выучил</button>
}
function ModalNotice({text}:{text:string}){
 useEffect(()=>{const zone=document.getElementById("feedback");if(zone)zone.textContent=text;return()=>{if(zone)zone.textContent=""}},[text]);return null;
}
type SessionProps={flow:Flow,d:Data,index:Lexicon,update:(f:Flow,p?:Data,practice?:boolean)=>void,close:()=>void,level:Level,today:string,learned:(id:string)=>boolean,mark:(id:string)=>void,missed:string[],start:(mode:Mode,ids:string[],n?:number,reset?:boolean)=>void};
function Session({flow:f,d,index,update,close,level,today,learned,mark,missed,start}:SessionProps){
 const modal=useRef<HTMLDialogElement>(null);
 const [translate,setTranslation]=useState(true),[shown,reveal]=useState(false),[speaking,lineNum]=useState(-1);
 const isScene=f.mode==="scene";
 const entry=entryFrom(index);
 const id=f.ids[isScene?0:f.at], item=entry(id), w=index[id];
 const scene=scenes[+id];
 const len=isScene?scene.lines.length:f.ids.length;
 const cards=(f.mode==="learn"&&!f.stage)||f.mode==="card",spoken=f.mode==="speak",listening=f.mode==="listen"||f.replay?.[id]!==undefined;
 const review=f.mode==="review";
 const sample=f.assemble?.[id]??f.replay?.[id]??((f.seed+f.at)%Math.max(1,w?.examples.length||1));
 const pair=w?buildPair(w,sample):null;
 const canBuild=!!pair&&tokens(pair.en).length>=2;
 const puzzle=f.mode==="build"||f.stage==="build"||f.assemble?.[id]!==undefined||
  (review&&canBuild&&(f.format==="build"||(!f.format&&f.at%2===1)));
 const test=!(isScene||cards||spoken);
 const title=f.done?names[f.mode]:puzzle?names.build:f.stage?"Проверка слов":names[f.mode];
 useEffect(()=>{
   if(f.done)return;
   if(isScene)scene.lines.forEach(([s])=>primeVoice(s));
   else (f.mode==="learn"?f.ids:f.ids.slice(f.at,f.at+5)).forEach(k=>{
      if(isGta(k)){primeVoice(entry(k).en);return}
      if(index[k])preloadWord(index[k]);
   });
   if(puzzle&&pair)primeVoice(pair.en);
 },[f.seed,f.stage,f.at,f.done,id,puzzle]);
 useEffect(()=>{
   const dialog=modal.current;
   dialog?.showModal();
   document.body.style.overflow="hidden";
   function reset(){lineNum(-1)}
   window.addEventListener("westword:stop",reset);
   return()=>{window.removeEventListener("westword:stop",reset);document.body.style.overflow="";dialog?.close();stopSpeech()};
 },[]);
 useEffect(()=>{if(modal.current)modal.current.scrollTop=0;reveal(false)},[f.at,f.stage,f.done,f.attempt]);

 const ruToEn=(f.mode==="review"||f.mode==="errors"||level!=="A2")&&!isGta(id)&&!listening;
 const textOf=(key:string)=>listening?index[key].examples[sample][1]:ruToEn?entry(key).en:entry(key).ru;
 function choices(){
   const seed=f.seed+f.at*13;
   const pool=isGta(id)?gta:fromReading(id)?[w,...Object.values(index).filter(x=>x.book&&x.id!==id),...course[level][0]]:course[w.level as Level][w.day];
   const used=new Set([clean(textOf(id))]);
   const candidates=shuffle(pool.map(x=>x.id),seed).filter(k=>{
     const value=clean(textOf(k));
     if(used.has(value))return false;
     used.add(value);return true;
   });
   return shuffle([id,...candidates.slice(0,level==="A2"?2:3)],seed+1432);
 }
 function answer(choice:string){
   if(f.answer)return;
   speakText(isGta(choice)?entry(choice).en:index[choice]?.en||"");
   const right=choice===id;
   const extra:Data={};
   const key="error."+id, prior=d[key];
   // A translation alone does not correct a missed dictation or word order.
   if(!right){
     if(puzzle||listening||!prior)extra[key]=puzzle?{build:sample}:listening?{sample}:true;
   }else if(prior?.build!==undefined?puzzle&&sample===prior.build:
            prior?.sample!==undefined?listening&&sample===prior.sample:true)extra[key]=null;
   if(!isGta(id)&&!review){
     if(!right){extra["box."+id]=0;extra["due."+id]=today}
     else if(!d["due."+id]||d["due."+id]<=today)extra["due."+id]=offset(today,1);
   }
   update({...f,answer:choice,score:(f.score||0)+Number(right)},extra);
 }
 function advance(grade?:Grade){
   const up:Data=grade?schedule(d,id,grade,today):{};
   const clean={...f,built:undefined,format:undefined,answer:undefined};
   if(grade==="again"){
     up["error."+id]=puzzle?{build:sample}:d["error."+id]||true;
     stopSpeech();
     update({...clean,ids:moveToEnd(f.ids,f.at),attempt:(f.attempt||0)+1},up);
   }
   else if(f.stage==="build")update({...clean,at:0,ids:shuffle(f.ids,f.seed),score:0,stage:"quiz"});
   else if(f.at<len-1)update({...clean,at:f.at+1},up);
   else if(f.mode==="learn"&&!f.stage)update({...clean,at:f.seed%len,stage:"build"});
   else if(f.mode==="card")close();
   else{
     if(f.mode==="learn")up["finished."+index[f.ids[0]].level+"."+f.day]=true;
     if(isScene)up["dialog."+id]=true;
     update({...clean,done:true},up);
   }
 }
 const translationToggle=<button className="textbtn" onClick={()=>setTranslation(!translate)}>{translate?<EyeOff size={17}/>:<Eye size={17}/>}{translate?"Скрыть перевод":"Показать перевод"}</button>;
 function examples(){
   return <>
     <div className="wordhero"><div><h2 lang="en">{w.en}<Sound text={w.en} level={w.level} asTerm={!!w.book}/></h2><p>{w.ipa&&<span className="ipa">/{w.ipa}/</span>} {w.ru}</p><ExplainButton text={`${w.en} — ${w.ru}`}/></div><Mark checked={learned(id)} onClick={()=>mark(id)}/></div>
     {w.book?<div className="sourceBadge"><BookOpen size={17}/>{w.book.title} · {w.book.level} · стр. {(w.focus?.page||0)+1}</div>:
      <aside className="usaTip"><Lightbulb size={20}/><div><b>Как говорят в США</b><p>{notes[w.en]}</p></div></aside>}
     <div className="sectionhead"><h3>{w.book?"В книге":"5 примеров"}</h3>{translationToggle}</div>
     <div className="examples">{w.examples.map(([en,ru],i)=><div className="line" key={i}><Sound text={en} level={w.level}/><div><span lang="en">{en.split(new RegExp("("+normalize(w.en).replaceAll("'","[’']")+")","ig")).map((v,j)=>j%2?<b className="green" key={j}>{v}</b>:v)}</span>{translate&&<small>{ru}</small>}<ExplainButton text={`${en} — ${ru}`}/></div></div>)}</div>
   </>
 }
 function speakingTask(){
   const pair=w.examples[level==="A2"?0:level==="B1"?2:3];
   return <><div className="prompt"><h2>Скажи по-английски</h2>
    <p>{pair[1]}</p><ExplainButton text={`${pair[0]} — ${pair[1]}`}/>
    <small>{level==="A2"?"Используй слово «"+w.en+"».":level==="B1"?"Затем добавь одну деталь от себя.":"Предложи ещё один вариант с тем же смыслом."}</small></div>
    <Recorder key={id} target={pair[0]}/>
    {shown?<div className="line solution"><Sound text={pair[0]} level={level}/><span>{pair[0]}<small>Сравни свой ответ с примером. Возможны и другие варианты.</small></span></div>:<button className="textbtn reveal" onClick={()=>reveal(true)}>Показать пример ответа</button>}
   </>
 }
 function question(){
   const phrase=ruToEn?item.ru:item.en;
   return <>
    {listening?<div className="prompt"><h2>Что ты услышал?</h2><p>Прослушай фразу и выбери её перевод.</p>
     <div className="listenBtns"><Sound text={w.examples[sample][0]} label="Слушать" level={level}/><Sound text={w.examples[sample][0]} label="Медленно" slow level={level}/></div>
     {shown||f.answer?<b lang="en">{w.examples[sample][0]}</b>:<button className="textbtn" onClick={()=>reveal(true)}>Показать текст</button>}
    </div>:<div className="prompt"><small>{ruToEn?"Как это сказать по-английски?":"Выбери перевод"}</small><h2>{phrase}{!ruToEn&&<Sound text={item.en} level={w?.level||level} asTerm={!!w?.book}/>}</h2>{!ruToEn&&<ExplainButton text={`${item.en} — ${item.ru}`}/>}</div>}
    <div className="answers">{choices().map(key=><button key={key} disabled={!!f.answer} className={f.answer?key===id?"right":f.answer===key?"wrong":"":""} onClick={()=>answer(key)}>{textOf(key)}{f.answer&&(key===id?<CircleCheck/>:key===f.answer?<X/>:null)}</button>)}</div>
    {f.answer&&<div role="status" className={"result"+(f.answer===id?"":" miss")}><strong>{f.answer===id?"Верно!":"Пока неверно. Задание добавлено в ошибки."}</strong>
     <div className="line"><Sound text={listening?w.examples[sample][0]:item.en} level={w?.level||level} asTerm={!!w?.book}/><span>{listening?w.examples[sample][0]:item.en}<small>{listening?w.examples[sample][1]:item.ru}</small><ExplainButton text={`${listening?w.examples[sample][0]:item.en} — ${listening?w.examples[sample][1]:item.ru}`}/></span></div></div>}
   </>
 }
 function conversation(){
   const [en,ru]=scene.lines[f.at];
   const yours=f.at%2===1;
   return <>
     <div className="sectionhead sceneheading"><h2>{scene.title}</h2>{translationToggle}</div>
     <button className="secondary" onClick={()=>speaking>=0?stopSpeech():speak(scene.lines.map(pair=>pair[0]),level,false,i=>lineNum(i),()=>lineNum(-1))}>{speaking>=0?<Square size={16}/>:<Headphones size={18}/>}{speaking>=0?"Остановить":"Прослушать весь диалог"}</button>
     {speaking>=0&&<div className="chat"><small>{speaking%2?"Ты":"Собеседник"}</small><b>{scene.lines[speaking][0]}</b>{translate&&<span>{scene.lines[speaking][1]}</span>}</div>}
     {speaking<0&&<>
       {f.at>0&&<div className="prevchat">{scene.lines[f.at-1][0]}</div>}
       <div className={"chat"+(yours?" yours":"")}><small>{yours?"Твоя очередь. Ответь вслух":"Собеседник"}</small>
       {(!yours||shown)&&<b>{en}<Sound text={en} level={level}/></b>}
       {(translate||yours&&!shown)&&<span>{ru}</span>}<ExplainButton text={`${en} — ${ru}`}/></div>
       {yours&&<><Recorder key={id+":"+f.at} target={en}/>{!shown&&<button className="textbtn reveal" onClick={()=>reveal(true)}>Показать вариант ответа</button>}</>}
       {!yours&&<p className="hint">Послушай реплику собеседника. В следующем шаге ответь по-английски.</p>}
     </>}
   </>
 }
 function finish(){
   return <div className="finish"><CircleCheck size={58}/><h2>{f.mode==="learn"?"Урок пройден!":isScene?"Диалог завершён!":"Тренировка завершена!"}</h2>
    <p>{test?"Правильных ответов — "+(f.score||0)+" из "+(len+(f.attempt||0)):isScene?"Ты отработал три реплики.":"Ты потренировал пять фраз."}</p>
    {f.mode==="learn"&&<p>Выучено {f.ids.filter(learned).length} из 5 слов. Отметки можно изменить в словаре.</p>}
    {missed.length>0&&<button className="secondary" onClick={()=>start("errors",missed,f.day,true)}><RotateCcw size={18}/>Повторить ошибки ({missed.length})</button>}
    <button className="primary" onClick={close}>Готово</button>
   </div>
 }
 const nextText=f.mode==="card"?"Закрыть":f.stage==="build"?"К проверке":f.at===len-1?(cards?"Собрать фразу":"Завершить"):cards?"Следующее слово":isScene?"Дальше":"Следующее задание";
 function selfRetry(){
   update({...f,answer:'repeat'},{["error."+id]:true,["box."+id]:0,["due."+id]:today});
 }
 return <dialog ref={modal} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===modal.current)close()}} aria-label={title}>
   <div className="sheet">
   <div className="modalhead"><b>{title}</b>{!f.done&&len>1&&f.stage!=="build"&&<span>{f.at+1} из {len}</span>}<button className="iconbtn" aria-label="Закрыть" onClick={close}><X/></button></div>
   {len>1&&!f.done&&f.stage!=="build"&&<div className="bar"><i style={{width:(f.at+1)/len*100+"%"}}/></div>}
   <div className="body" key={[id,f.at,f.stage,f.attempt].join(":")}>
    {review&&!f.done&&<div className="reviewMode">
      <small>{w.book?"Из книги · "+w.book.title:"Повторение · "+w.level}</small>
      {canBuild&&!f.answer&&<button className="textbtn" onClick={()=>{stopSpeech();update({...f,built:undefined,format:puzzle?"choice":"build"})}}>{puzzle?"Выбрать перевод":"Собрать фразу"}</button>}
    </div>}
    {f.done?finish():cards?examples():spoken?speakingTask():isScene?conversation():puzzle&&pair?
     <Puzzle pair={pair} level={w.level} seed={f.seed+f.at+(f.attempt||0)} built={f.built||[]} context={!!w.book}
       change={built=>update({...f,built})} answer={f.answer} right={f.answer===id} check={ok=>answer(ok?id:"wrong")}/>:question()}
   </div>
   {!f.done&&review&&f.answer&&<Ratings d={d} id={id} rate={advance}/>}
   {!f.done&&!(review&&f.answer)&&!(puzzle&&!f.answer)&&<div className="modalfoot">
     {spoken?<button className="textbtn" disabled={!!f.answer} onClick={selfRetry}>{f.answer?"В ошибках":"Не вспомнил"}</button>:!test&&f.at>0?<button className="secondary" onClick={()=>update({...f,answer:undefined,at:f.at-1})}>Назад</button>:null}
     <button className="primary" disabled={(test&&!f.answer)||speaking>=0} onClick={()=>advance()}>{nextText}</button>
   </div>}
   <div id="feedback" role="status"/>
   </div>
 </dialog>
}
