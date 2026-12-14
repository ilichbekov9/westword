"use client";
import {useState,useEffect,useRef,Fragment} from "react";
import {Heart,Shuffle,ChevronDown,ExternalLink,Search,Bookmark,BookmarkCheck,BookOpen,Check,CircleCheck,Clock3,LibraryBig,Square,Volume2,X,Eye,EyeOff,RefreshCw,Headphones} from "lucide-react";
import type {Level} from "../lib/course";
import type {Data} from "../lib/store";
import {hitData,pinned,togglePin,type Hit,phraseKey} from "../lib/library";
import {type Book,books,coverOf,splitText,wordsIn,normalize} from "../lib/lexicon";
import {Sound,speak,stopSpeech,primeVoice,unlockVoice,type SpeechLevel} from "./audio";
import {speakText} from "../lib/speech";
import {dateKey} from "../lib/store";
import {askTutor} from "../lib/ai";
import {ExplainButton} from "./AIChat";
type Save=(patch:Data)=>void;

const bookNumber=(b:Book)=>books.indexOf(b);
const doneKey=(b:Book)=>"read.done."+b.id;
const pageKey=(b:Book)=>"read.page."+b.id;
const speedOptions=[1,.75];
const chapterKey=(b:Book)=>"ai.chapters."+b.id;
const storedPages=(b:Book,d:Data):Book["pages"]=>[
 ...b.pages,
 ...(Array.isArray(d[chapterKey(b)])?d[chapterKey(b)] as Book["pages"]:[])
];
const pageIndex=(b:Book,d:Data)=>Math.max(0,Math.min(storedPages(b,d).length-1,Number(d[pageKey(b)])||0));
export function ResumeReading({d,open}:{d:Data,open:(b:Book)=>void}){
 const b=books.find(book=>book.id===d["read.last"]);
 if(!b)return null;
 return <button className="readBack" onClick={()=>open(b)}>
  <img src={coverOf(b)} alt=""/>
  <span><small>Продолжить чтение</small><b lang="en">{b.title}</b></span>
  <span className="readStep">Стр. {pageIndex(b,d)+1} из {b.pages.length}<BookOpen size={21}/></span>
 </button>
}
const topics:Record<string,string>={cities:"Города и поездки",nature:"Природа",life:"Жизнь в США",space:"Наука и техника",mystery:"Загадки",fiction:"Пересказы"};
const levels=["Все","A1","A2","B1","B2"];
const starKey=(b:Book)=>"read.star."+b.id;
const readTime=(b:Book)=>Math.max(2,Math.round(b.pages.flat().reduce((n,x)=>n+wordsIn(x.en).length,0)/65));

const clean=(s:string)=>normalize(s).replaceAll("ё","е").replace(/[.,?!«»’']/g,"");
const searchable=new Map(books.map(b=>[b.id,clean([b.title,b.ru,b.teaser,topics[b.topic],b.credit].join(" "))]));
const levelOptions=levels.slice(1);
const howManyDone=(d:Data)=>books.filter(b=>d[doneKey(b)]).length;
const starCount=(d:Data)=>books.filter(b=>d[starKey(b)]).length;
export function ReadingProgress({d,go}:{d:Data,go:()=>void}){
 return <section className="bookStats">
   <div className="sectionhead"><h2>Чтение</h2><button className="textbtn" onClick={go}><LibraryBig size={18}/>Выбрать книгу</button></div>
   <div className="box progressShelf">
    <div><strong>Прочитано {howManyDone(d)} из {books.length}</strong><small>Сохранено слов — {pinned(d).length}</small></div>
    {levelOptions.map(level=>{const all=books.filter(b=>b.level===level),n=all.filter(b=>d[doneKey(b)]).length;return <div className="levelCount" key={level}><div><b>{level}</b><small>{n} из {all.length}</small></div><div className="bar"><i style={{width:100*n/all.length+"%"}}/></div></div>})}
   </div>
 </section>
}
function Star({b,d,patch}:{b:Book,d:Data,patch:Save}){
 const on=!!d[starKey(b)];
 return <button className="starBook" onClick={()=>patch({[starKey(b)]:on?null:true})} aria-pressed={on} aria-label={(on?"Убрать из избранного — ":"В избранное — ")+b.title} title={on?"В избранном":"В избранное"}><Heart size={20} fill={on?"currentColor":"none"}/></button>
}
function BookCard({b,d,open,patch}:{b:Book,d:Data,open:(b:Book)=>void,patch:Save}){
 const p=pageIndex(b,d),done=!!d[doneKey(b)],started=d[pageKey(b)]!=null;
 return <article className="bookTile"><button className="bookCard" onClick={()=>open(b)}>
    <span className="bookCover" style={{backgroundColor:b.color}}>
     <img src={coverOf(b)} alt="" loading="lazy" decoding="async" onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src="/books/fallback.svg"}}/>
     <span className="bookLevel" style={{color:b.color}}>{b.level}</span>
     <b lang="en">{b.title}</b>
    </span>
    <span className="summary">{b.teaser}</span>
    <span className="metaBook">
     {done?<span className="green"><CircleCheck size={16}/>Прочитано</span>:started?<span className="green"><BookmarkCheck size={16}/>Стр. {p+1} из {b.pages.length}</span>:<span>{topics[b.topic]}</span>}
     <span><Clock3 size={14}/>{readTime(b)} мин</span>
    </span>
    {started&&!done&&<span className="readingBar" style={{width:(p+1)/b.pages.length*100+"%"}}/>}
   </button><Star {...{b,d,patch}}/></article>
}
function DailyPick({pool,d,open}:{pool:Book[],d:Data,open:(b:Book)=>void}){
 const [other,pick]=useState(0);
 const resume=pool.find(b=>b.id===d["read.last"]);
 const unstarted=pool.filter(b=>!d[doneKey(b)]&&b!==resume);
 const choices=unstarted.length?unstarted:pool;
 const offset=Math.floor(Date.parse(dateKey())/86400000);
 const b=(!other&&resume)||choices[(offset+other)%choices.length];
 if(!b)return null;
 const started=d[pageKey(b)]!=null&&!d[doneKey(b)]||resume===b;
 return  <div className="dailyPick" style={{backgroundImage:`linear-gradient(90deg,#062923eb 0%,#052d27a6 30%,#052d2700 78%),url("${coverOf(b)}")`}}>
  <div className="dailyContent">
   <div className="dailyKicker"><b>{b.level}</b><span>{started?"Продолжить чтение":other?"Тебе может понравиться":"Книга дня"}</span><i/><span>{readTime(b)} мин</span></div>
   <h2 lang="en">{b.title}</h2>
   <p>{b.teaser}</p>
   <div className="dailyButtons"><button className="primary" onClick={()=>open(b)}><BookOpen size={19}/>{started?"Читать со стр. "+(pageIndex(b,d)+1):"Начать чтение"}</button>
    {choices.length>1&&<button onClick={()=>pick(other+1)} aria-label="Предложить другую книгу" title="Предложить другую книгу"><Shuffle size={18}/><span>Другая книга</span></button>}</div>
  </div>
 </div>
}
function WordDrill({hits,close}:{hits:Hit[],close:()=>void}){
 const [stack,setStack]=useState(hits),[answer,reveal]=useState(false);
 const x=stack[0]&&hitData(stack[0]);
 function move(repeat:boolean){
  stopSpeech();reveal(false);
  setStack(repeat?[...stack.slice(1),stack[0]]:stack.slice(1));
 }
 return <div className="box reviewBox">
  {x?<><small>Осталось повторить — {stack.length}</small>
    <h2 lang="en">{x.term}<Sound text={x.term} asTerm level={x.book.level as SpeechLevel}/></h2>
    <p lang="en">{x.passage.en}</p>
    {answer?<><p className="green"><b>{x.def}</b></p>{x.phrase&&<p>{x.phrase.english} — {x.phrase.russian}</p>}<p>{x.passage.ru}</p>
     <div className="actions"><button className="secondary" onClick={()=>move(true)}>Повторить ещё</button><button className="primary" onClick={()=>move(false)}><Check size={16}/>Помню</button></div></>:<button className="primary" onClick={()=>reveal(true)}>Показать перевод</button>}
  </>:<><CircleCheck className="green" size={32}/><h2>Все слова повторены!</h2></>}
  <button className="textbtn" onClick={close}>К списку слов</button>
 </div>
}
export function Shelf({level,d,patch,active,openNow,onOpened,review}:{review:()=>void,level:Level,d:Data,patch:Save,active:Save,openNow?:Book,onOpened:()=>void}){
 const [filter,setFilter]=useState("Все"),[reading,setReading]=useState<{book:Book,focus?:Hit}|null>(null);
 const [saved,setSaved]=useState(false),[drill,setDrill]=useState(false);
 const [q,setQ]=useState(""),[topic,setTopic]=useState(""),[state,setState]=useState(""),[limit,setLimit]=useState(12);
 const marks=pinned(d);
 const preferred=filter==="Все"?level:filter;
 const query=clean(q.trim());
 const favorites=starCount(d);
 const results=books.filter(b=>(filter==="Все"||b.level===filter)&&(!topic||b.topic===topic)&&
  (!state||state==="star"&&d[starKey(b)]||state==="done"&&d[doneKey(b)]||state==="reading"&&d[pageKey(b)]!=null&&!d[doneKey(b)]||state==="new"&&d[pageKey(b)]==null)&&
  (!query||searchable.get(b.id)!.includes(query))).sort((a,b)=>Number(b.level===level)-Number(a.level===level)||Number(a.kind==="original")-Number(b.kind==="original"));
 const suggestLevel=filter==="Все"&&d["read.last"]?books.find(b=>b.id===d["read.last"])?.level||preferred:preferred;
 function open(b:Book,focus?:Hit){
  unlockVoice();stopSpeech();
  if(!focus){
    const page=d[doneKey(b)]&&d["read.last"]!==b.id?0:pageIndex(b,d);
    patch({[pageKey(b)]:page,"read.last":b.id});
    window.history.replaceState(window.history.state,"","#reading/"+b.id);
  }
  setReading({book:b,focus});
 }
 useEffect(()=>{if(openNow){open(openNow);onOpened()}},[openNow]);
 function toggleSaved(){stopSpeech();setDrill(false);setSaved(!saved)}
 function reset(){setQ("");setFilter("Все");setTopic("");setState("");setLimit(12)}
 function changeState(s:string){setState(s);setLimit(12)}
 const filtered=!!(state||topic||query||filter!=="Все");
 return <>
  <div className="sectionhead welcome libraryHead">
   <h1>{saved?"Мои слова":"Чтение"}</h1>
   <div className="shelfTools">
    {!saved&&<button className="secondary savedButton favBtn" aria-label={"Избранное, "+favorites} aria-pressed={state==="star"} onClick={()=>changeState(state==="star"?"":"star")}><Heart size={18} fill={state==="star"?"currentColor":"none"}/><span>Избранное</span>{favorites>0&&<strong>{favorites}</strong>}</button>}
    <button className="secondary savedButton" onClick={toggleSaved}>{saved?<><LibraryBig size={19}/>Все книги</>:<><Bookmark size={18}/>Мои слова{marks.length>0&&<strong>{marks.length}</strong>}</>}</button>
   </div>
  </div>
  {!saved?<>{!state&&!topic&&<DailyPick key={filter} pool={books.filter(b=>b.level===suggestLevel)} d={d} open={open}/>}
   <div className="libraryCatalog">
    <div className="shelfHeading">
     <h2>{state==="star"?"Избранное":state==="done"?"Прочитано":state==="reading"?"Читаю":state==="new"?"Не начато":"Библиотека"} <span className="counter" aria-live="polite">{results.length}</span></h2>
     {filtered?<button className="textbtn" onClick={reset}>Сбросить фильтры</button>:<small>Прочитано {howManyDone(d)} из {books.length}</small>}
    </div>
    <div className="libraryFilters">
     <div role="group" aria-label="Уровень книг" className="chips bookFilters">{levels.map(l=><button key={l} aria-pressed={filter===l} className={l===filter?"chosen":""} onClick={()=>{setFilter(l);setLimit(12)}}>{l}</button>)}</div>
     <label className="filterSelect"><select aria-label="Тема книги" value={topic} onChange={e=>{setTopic(e.target.value);setLimit(12)}}><option value="">Все темы</option>{Object.entries(topics).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select><ChevronDown size={16}/></label>
     <label className="filterSelect"><select value={state} aria-label="Статус чтения" onChange={e=>changeState(e.target.value)}><option value="">Все книги</option><option value="new">Не начато</option><option value="reading">Читаю</option><option value="done">Прочитано</option><option value="star">Избранное</option></select><ChevronDown size={16}/></label>
     <div className="search bookSearch"><Search size={18}/><input type="search" placeholder="Поиск книг" aria-label="Поиск книг на русском и английском" value={q} onChange={e=>{setQ(e.target.value);setLimit(12)}}/></div>
    </div>
   </div>
   {results.length?<><div className="shelf">{results.slice(0,limit).map(b=><BookCard key={b.id} {...{b,d,open,patch}}/>)}</div>
    <div className="shelfFoot">
     {results.length>limit&&<button className="secondary" onClick={()=>setLimit(limit+12)}>Показать ещё {Math.min(12,results.length-limit)}<ChevronDown size={17}/></button>}
     <small>Показано {Math.min(limit,results.length)} из {results.length}</small>
    </div></>:<div className="box empty"><BookOpen size={35}/><h3>{state==="star"&&!favorites?"Здесь будут любимые книги":"Книг с такими условиями нет"}</h3><p>{state==="star"&&!favorites?"Нажми на сердечко на обложке, чтобы отложить книгу.":"Попробуй изменить тему, статус или поисковый запрос."}</p><button className="secondary" onClick={reset}>Все книги</button></div>}
   </>:<>
   {drill?<WordDrill hits={marks} close={()=>{stopSpeech();setDrill(false)}}/>:marks.length?<><div className="sectionhead savedHeading"><small>В словаре — {marks.length}</small><div className="actions"><button className="secondary" onClick={()=>{stopSpeech();setDrill(true);active({})}}>Карточки</button><button className="primary" onClick={review}><RefreshCw size={17}/>Повторить</button></div></div><div className="savedList box">{marks.map(hit=>{
     const x=hitData(hit)!;
     return <div className="savedItem" key={x.key}><Sound asTerm text={x.term} level={x.book.level as SpeechLevel}/>
      <button onClick={()=>open(x.book,hit)}><strong lang="en">{x.term}</strong><span>{x.def}</span>
       {x.phrase&&<small>{x.phrase.english} — {x.phrase.russian}</small>}
       <small className="green">{x.book.title} · стр. {hit.page+1}</small>
      </button>
      <button className="iconbtn green" aria-label={"Убрать слово "+x.term} onClick={()=>patch(togglePin(d,hit))}><Bookmark fill="currentColor" size={20}/></button>
     </div>
   })}</div></>:<div className="empty box"><Bookmark/><h3>Сохрани слово из книги</h3><p>Нажми на слово в тексте и выбери закладку рядом с переводом. Слова и фразы появятся и в общем словаре.</p><button className="primary" onClick={toggleSaved}>Выбрать книгу</button></div>}
   </>}
   {reading&&<Reader key={reading.book.id} b={reading.book} focus={reading.focus} d={d} patch={patch} active={active} close={()=>{window.history.replaceState(window.history.state,"","#reading");setReading(null)}}/>}
 </>
}
function SourceNote({b}:{b:Book}){
 if(!b.source)return <small className="sourceNote">Оригинальная история Westword</small>
 return <div className="sourceNote">
  <span>{b.kind==="retelling"?"Вольный пересказ · Оригинал":b.kind==="true"?"По реальным событиям · Источник":"Художественная история · Источник фактов"}</span>
  <a href={b.source} target="_blank" rel="noreferrer">{b.credit.replaceAll("Public domain","Общественное достояние")} <ExternalLink size={14}/></a>
 </div>
}
function ReadFinish({b,d,patch,close,restart}:{b:Book,d:Data,patch:Save,close:()=>void,restart:()=>void}){
 const [choice,choose]=useState(0);
 const [q,...opts]=b.quiz;
 const right=(bookNumber(b)*7+1)%3;
 function answer(i:number){choose(i+1);if(i===0)patch({["read.quiz."+b.id]:true})}
 return <div className="endBook">
   <div className="endHeading">   <img src={coverOf(b)} alt="" onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src="/books/fallback.svg"}}/><div><span className="green"><CircleCheck size={18}/>Книга прочитана</span><h2 lang="en">{b.title}</h2><small>{b.level} · {b.pages.length} стр.</small></div></div>
   <div className="bookQuiz">
    <small>{d["read.quiz."+b.id]?"Проверка пройдена":"Проверь себя"}</small><h3>{q}</h3>
    {[0,1,2].map(n=>{const i=(n+3-right)%3;return <button disabled={choice===1} className={choice===i+1?(i===0?"correct":"wrong"):""} key={i} onClick={()=>answer(i)}>{opts[i]}{choice===i+1&&(i===0?<Check size={18}/>:<X size={18}/>)}</button>})}
    <p role="status">{choice===1?"Верно!":choice>1?"Попробуй ещё раз.":""}</p>
   </div>
   <div className="endControls"><button className="primary" onClick={close}>Вернуться к книгам</button><button className="textbtn" onClick={restart}><RefreshCw size={16}/>Прочитать ещё раз</button></div>
   <SourceNote b={b}/>
 </div>
}
function Reader({b,focus,d,patch,active,close}:{b:Book,focus?:Hit,d:Data,patch:Save,active:Save,close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 const paper=useRef<HTMLDivElement>(null);
 const panel=useRef<HTMLDivElement>(null);
 const [pages,setPages]=useState(()=>storedPages(b,d));
 const [continuing,setContinuing]=useState(false);
 const [continueError,setContinueError]=useState("");
 const [hit,select]=useState<Hit|null>(focus||null);
 const [lookupPage,setLookupPage]=useState(focus?.page);
 const [translated,translate]=useState(!!d["read.parallel"]);
 const [more,setMore]=useState(false);
 const [playing,setPlaying]=useState(-1);
 const [soundError,setSoundError]=useState(false);
 const [complete,finish]=useState(false);
 const [startAt,setStartAt]=useState(0);
 const level=b.level as SpeechLevel;
 const def=hit?hitData(hit):null;
 const p=lookupPage??Math.max(0,Math.min(pages.length-1,Number(d[pageKey(b)])||0));
 const paragraphs=pages[p];
 const pageTranslations=(paragraphs.find(item=>"translations" in item) as (typeof paragraphs[number]&{translations?:Record<string,string>})|undefined)?.translations;
 const size=[0,1,2].includes(d["read.font"])?Number(d["read.font"]):1;
 const speed=speedOptions.includes(d["read.rate"])?Number(d["read.rate"]):1;
 const last=p===pages.length-1;
 useEffect(()=>{setPages(storedPages(b,d))},[b.id,d[chapterKey(b)]]);
 useEffect(()=>{
  const el=dialog.current!;
  const before=document.body.style.overflow;
  document.body.style.overflow="hidden";
  el.showModal();
  const stopped=()=>setPlaying(-1),error=()=>setSoundError(true);
  window.addEventListener("westword:stop",stopped);
  window.addEventListener("westword:noaudio",error);
  return ()=>{
    window.removeEventListener("westword:stop",stopped);
    window.removeEventListener("westword:noaudio",error);
    document.body.style.overflow=before;el.close();stopSpeech();
  };
 },[]);
 useEffect(()=>{
   if(complete)return;
   for(const para of paragraphs)primeVoice(para.en);
   const visibleWords=new Set([b.title,...paragraphs.map(x=>x.en)].flatMap(wordsIn));
   for(const word of visibleWords)primeVoice(word,true);
   if(paper.current)paper.current.scrollTop=0;
 },[paragraphs,complete,b.title]);
 function fit(el:HTMLElement|null|undefined){
    if(!el||!paper.current)return;
    const region=paper.current.getBoundingClientRect(),box=el.getBoundingClientRect();
    if(box.bottom>region.bottom-15||box.top<region.top+5){
      paper.current.scrollTop+=box.top-region.top-(box.height>region.height-55?15:(region.height-box.height)*.4);
    }
 }
 useEffect(()=>{
   if(def){primeVoice(def.term,true);if(panel.current)panel.current.scrollTop=0}
   const ticket=window.requestAnimationFrame(()=>{
     if(def)fit(paper.current?.querySelector<HTMLElement>(".pointed"));
     else if(playing>=0)fit(paper.current?.querySelector<HTMLElement>(".readingNow"));
   });
   return ()=>cancelAnimationFrame(ticket);
 },[hit,playing,more,size,translated]);
 function changePage(n:number){
   stopSpeech();select(null);setMore(false);setStartAt(0);setSoundError(false);finish(false);unlockVoice();
   setLookupPage(undefined);
   window.history.replaceState(window.history.state,"","#reading/"+b.id);
   active({[pageKey(b)]:n,"read.last":b.id});
 }
 function done(){
    stopSpeech();select(null);active({[doneKey(b)]:true,...(d["read.last"]===b.id?{"read.last":null}:{})});
    window.history.replaceState(window.history.state,"","#reading");finish(true);
 }
 async function continueStory(){
   if(continuing)return;
   setContinuing(true);setContinueError("");
   try{
    const previous=pages.slice(-3).flat().map(x=>x.en).join("\n");
    const prompt=[
      "Continue this English-learning story as its next complete chapter.",
      `Book title: ${b.title}. Level: ${b.level}.`,
      "Write 500 to 800 English words, in clear natural English suitable for the stated level. Continue the existing characters and events without repeating the prior text.",
      "Return only valid JSON with this shape: {\"paragraphs\":[{\"en\":\"English paragraph\",\"ru\":\"Accurate Russian translation\"}],\"vocabulary\":{\"normalized english word\":\"Russian contextual meaning\"}}.",
      "Use 12 to 24 paragraphs. Every English word in every paragraph must have an entry in vocabulary, with lowercase normalized keys (curly apostrophes normalized to straight apostrophes). Include contractions as one word. Keep the Russian translation aligned paragraph by paragraph.",
      `Previous chapter ending:\n${previous}`
    ].join("\n\n");
    const response=await askTutor(prompt,{maxTokens:8192});
    const json=response.replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/,"").trim();
    const result=JSON.parse(json) as {paragraphs?:{en?:string;ru?:string}[];vocabulary?:Record<string,string>};
    if(!Array.isArray(result.paragraphs)||!result.vocabulary)throw new Error("ИИ вернул продолжение в неверном формате. Попробуй ещё раз.");
    const paragraphs=result.paragraphs.map(item=>({en:item.en?.trim()||"",ru:item.ru?.trim()||""}));
    if(paragraphs.some(item=>!item.en||!item.ru))throw new Error("В продолжении не хватает английского текста или перевода.");
    const count=paragraphs.reduce((sum,item)=>sum+(wordsIn(item.en).length),0);
    if(count<500||count>800)throw new Error(`Получилось ${count} слов вместо требуемых 500–800. Запроси продолжение ещё раз.`);
    const translations=Object.fromEntries(Object.entries(result.vocabulary).map(([key,value])=>[normalize(key),value.trim()]).filter(([key,value])=>key&&value));
    const missing=[...new Set(paragraphs.flatMap(item=>wordsIn(item.en).map(normalize)))].filter(word=>!translations[word]);
    if(missing.length)throw new Error(`ИИ не добавил перевод ${missing.length} слов. Повтори запрос, чтобы сохранить кликабельные переводы.`);
    const nextPages:Book["pages"]=[];
    for(let i=0;i<paragraphs.length;i+=4){
     const page=paragraphs.slice(i,i+4) as Array<Book["pages"][number][number]&{translations?:Record<string,string>}>;
     page[0]={...page[0],translations};
     nextPages.push(page as Book["pages"][number]);
    }
    const allPages=[...pages,...nextPages];
    active({[chapterKey(b)]:[...(Array.isArray(d[chapterKey(b)])?d[chapterKey(b)] as Book["pages"]:[]),...nextPages],[pageKey(b)]:pages.length,"read.last":b.id});
    setPages(allPages);setLookupPage(pages.length);setMore(false);stopSpeech();
   }catch(cause){
    setContinueError(cause instanceof Error?cause.message:"Не удалось сгенерировать продолжение.");
   }finally{
    setContinuing(false);
   }
 }
 function dismiss(){stopSpeech();select(null);setMore(false)}
 function play(from=0,one=false,rate=speed){
   if(playing>=0&&(one?from===playing:true)&&rate===speed){stopSpeech();return}
   dismiss();setSoundError(false);active({});
   speak(paragraphs.slice(from,one?from+1:undefined).map(x=>x.en),level,false,n=>{setStartAt(from+n);setPlaying(from+n)},()=>{setStartAt(0);setPlaying(-1)},rate);
 }
 function changeRate(){
   const rate=speedOptions[(speedOptions.indexOf(speed)+1)%speedOptions.length];
   patch({"read.rate":rate});
   if(playing>=0)play(playing,false,rate);
 }
 function wordClick(part:number,word:number,passage:{en:string;ru:string},translations?:Record<string,string>){
   const term=wordsIn(passage.en)[word];
   const started=term?speakText(term,speed):true;
   setSoundError(!started);
   setMore(false);
   if(hit&&hit.word===word&&hit.part===part){select(null);return}
   select({book:bookNumber(b),page:p,word,part,passage,translations});
   active({});
 }
 function interactive(line:string,part:number,ru=b.ru,translations?:Record<string,string>){
  let offset=0;
  return line.split(/(\s+)/).map((partText,idx)=>{
   if(!partText.trim())return <Fragment key={idx}>{partText}</Fragment>;
   return <span className="readingUnit" key={idx}>{splitText(partText).map((token,i)=>{
    if(!(i%2))return <Fragment key={i}>{token}</Fragment>;
    const word=offset++;
    const pointed=hit?.part===part&&hit.word===word;
    const inPhrase=hit?.part===part&&def?.phrase&&word>=def.phrase.start&&word<def.phrase.end;
    return <button key={i} className={"readWord"+(pointed?" pointed":inPhrase?" inPhrase":"")} onClick={()=>wordClick(part,word,{en:line,ru},translations)} aria-pressed={pointed}>{token}{pointed&&<Volume2 size={13} aria-label="Слушать слово"/>}</button>
   })}</span>
  })
 }
 return <dialog className="reader" ref={dialog} aria-label={b.title} onCancel={e=>{e.preventDefault();if(hit)dismiss();else close()}} onClick={e=>{if(e.target===dialog.current)close()}}>
  <div className="readerShell">
   <div className="readHeader"><button className="textbtn" onClick={close}><LibraryBig size={20}/>{focus?"Мои слова":"Все книги"}</button>
    <div className="readHeaderActions">
     <Star {...{b,d,patch}}/>
     <button className="iconbtn letter" title="Уменьшить шрифт" aria-label="Уменьшить шрифт" onClick={()=>patch({"read.font":size-1})} disabled={!size}>А−</button>
     <button className="iconbtn letter" title="Увеличить шрифт" aria-label="Увеличить шрифт" onClick={()=>patch({"read.font":size+1})} disabled={size===2}>А+</button>
     <button className={"iconbtn"+(translated?" chosen":"")} aria-pressed={translated} title={translated?"Скрыть перевод":"Показать перевод"} aria-label={translated?"Скрыть перевод":"Показать перевод"} onClick={()=>{translate(!translated);patch({"read.parallel":!translated})}}>{translated?<EyeOff size={21}/>:<Eye size={21}/>}</button>
     <button className="iconbtn" aria-label="Закрыть книгу" onClick={close}><X size={23}/></button>
    </div>
   </div>
   <div className="bar"><i style={{width:(p+1)*100/b.pages.length+"%"}}/></div>
   <div className="paper" ref={paper} onClick={e=>{if(hit&&!(e.target as Element).closest("button"))dismiss()}}>
    {complete?<ReadFinish {...{b,d,patch,close}} restart={()=>changePage(0)}/>:<article className={"paperInner font"+size}>
      <div className="readTitle"><img src={coverOf(b)} alt=""/><div><span style={{color:b.color}}>{b.level} · Стр. {p+1} из {pages.length}</span>
      <h2 lang="en">{interactive(b.title,-1)}</h2><p>{b.ru}</p></div></div>
      <div className="readPlayer">
       <button className="playerBtn" onClick={()=>play(startAt)}>{playing>=0?<Square size={15} fill="currentColor"/>:<Headphones size={19}/>}{playing>=0?"Остановить":startAt?"Продолжить":"Слушать страницу"}</button>
       <button className="rate" aria-label={"Скорость чтения "+speed+"×. Изменить"} onClick={changeRate}>{String(speed).replace(".",",")}×</button>
      </div>
      {p===0&&<small className="tapTip">Нажми на любое слово для перевода. Значок глаза покажет перевод всей страницы.</small>}
      {soundError&&<small role="alert">Не получилось включить звук. Проверь подключение и попробуй ещё раз.</small>}
      {paragraphs.map(({en,ru},i)=><div className={"passage"+(playing===i?" readingNow":"")} key={p+"-"+i}>
       <button className="listenPart" onClick={()=>play(i,true)} aria-label={playing===i?"Остановить абзац":"Прослушать абзац "+(i+1)}>{playing===i?<Square size={15} fill="currentColor"/>:<Volume2 size={19}/>}</button>
       <p lang="en">{interactive(en,i,ru,pageTranslations)}</p>{translated&&<p className="paraRu">{ru}</p>}
       <ExplainButton text={`${en} — ${ru}`}/>
      </div>)}
      <SourceNote b={b}/>
    </article>}
   </div>
   {!complete&&(def&&hit?<div className="definition" ref={panel} role="region" aria-label="Перевод слова" aria-live="polite">
     <div className="termHead"><Sound asTerm rate={speed} key={def.term} text={def.term} level={level}/><strong lang="en">{def.term}</strong>
       <ExplainButton text={`${def.term} — ${def.def}`}/>
       <button className="iconbtn green" aria-label={d[def.key]?"Убрать из моих слов":"Сохранить в мои слова"} aria-pressed={!!d[def.key]} onClick={()=>active(togglePin(d,hit))}><Bookmark size={22} fill={d[def.key]?"currentColor":"none"}/></button>
       <button className="iconbtn" aria-label="Закрыть перевод" onClick={dismiss}><X size={23}/></button>
     </div>
     <p>{def.def}</p>
     {def.phrase&&<div className="phrase phraseLine">
        <span><b lang="en">{def.phrase.english}</b> — {def.phrase.russian}</span>
        <button className="textbtn" aria-pressed={!!d[phraseKey(def.phrase.english)]}
          onClick={()=>active(togglePin(d,{...hit,phrase:true}))}>
          <Bookmark size={16} fill={d[phraseKey(def.phrase.english)]?"currentColor":"none"}/>
          {d[phraseKey(def.phrase.english)]?"Фраза сохранена":"Сохранить фразу"}
        </button>
      </div>}
     {hit.part>=0&&<button className="textbtn" onClick={()=>setMore(!more)}>{more?"Скрыть перевод абзаца":"Показать перевод абзаца"}</button>}
     <ExplainButton text={`${def.passage.en} — ${def.passage.ru}`}/>
     {more&&<p className="defRu">{def.passage.ru}</p>}
   </div>:<div className="pager">
     {last&&<div className="continueChapter"><button className="secondary" onClick={continueStory} disabled={continuing}>
       {continuing?"ИИ пишет продолжение…":"Следующая глава (продолжить с ИИ)"}
     </button>{continueError&&<small role="alert">{continueError}</small>}</div>}
      <button className="secondary" disabled={p===0} onClick={()=>changePage(p-1)}>Назад</button>
     <span>{p+1} из {pages.length}</span>
      <button className="primary" onClick={()=>last?done():changePage(p+1)}>{last?"Завершить":"Дальше"}</button>
    </div>)}
  </div>
 </dialog>
}
