import {books,type Book,wordsIn,normalize,termKeys,phrasesIn,inContext} from './lexicon';
import type {Data} from './store';
import type {Word} from './course';

export type Hit={
 book:number,page:number,part:number,word:number,phrase?:boolean,
 passage?:{en:string;ru:string},translations?:Record<string,string>
};
export type LibraryWord=Omit<Word,"level">&{
 level:Word["level"]|"A1"; book?:Book; focus?:Hit;
};
const terms=new Map(termKeys.map((s,i)=>[s,i]));
export const fromReading=(id:string)=>/^read\.(word|phrase)\./.test(id);
const markKey=(term:string,hit:Hit)=>"read.word."+(terms.has(normalize(term))
 ?terms.get(normalize(term))
 :`extra.${hit.book}.${hit.page}.${hit.part}.${hit.word}`);
export const phraseKey=(s:string)=>"read.phrase."+normalize(s).replaceAll("'","_").replaceAll(" ",".");

const cache=new WeakMap<Hit,ReturnType<typeof resolveHit>>();
export function hitData(hit:Hit){
 if(!hit||typeof hit!=="object")return;
 if(!cache.has(hit))cache.set(hit,resolveHit(hit));
 return cache.get(hit);
}
function resolveHit(hit:Hit){
 const book=books[hit.book];
 if(!book || (!hit.passage && !book.pages[hit.page]))return;
 const passage=hit.passage||(hit.part===-1?{en:book.title,ru:book.ru}:book.pages[hit.page]?.[hit.part]);
 if(!passage)return;
 const term=wordsIn(passage.en)[hit.word];
 if(!term)return;
 const phrase=phrasesIn(passage.en,book)[hit.word];
 if(hit.phrase){
   if(!phrase)return;
   return {book,passage,term:phrase.english,phrase:undefined,def:phrase.russian,key:phraseKey(phrase.english)};
 }
 return {
  book,passage,term,phrase,
  def:inContext(term,passage.en,book)||hit.translations?.[normalize(term)]||"Перевод пока недоступен",
  key:markKey(term,hit)
 };
}
export function pinned(d:Data):Hit[]{
 return Object.keys(d).filter(k=>fromReading(k)&&d[k]&&hitData(d[k])?.key===k).map(k=>d[k]).reverse();
}
export function libraryWords(d:Data):LibraryWord[]{
 return pinned(d).map(focus=>{
  const x=hitData(focus)!;
  return {id:x.key,en:x.term,ru:x.def,level:x.book.level as LibraryWord['level'],book:x.book,focus,
    day:0,examples:[[x.passage.en,x.passage.ru]]};
 });
}
export function togglePin(d:Data,hit:Hit):Data{
 const x=hitData(hit);
 if(!x)return {};
 if(!d[x.key])return {[x.key]:hit};
 const patch:Data={[x.key]:null};
 for(const prefix of ["known.","error.","box.","due.","ease.","lapses."])patch[prefix+x.key]=null;
 return patch;
}
