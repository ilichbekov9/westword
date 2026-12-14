import {useEffect, useRef, useState} from "react";
import {guestStore, GUEST_KEY, type Data} from "./guest";
export type {Data} from "./guest";

export function useProgress() {
  const [view, setView] = useState({data: {} as Data, storageError: false, ready: false});
  const write = useRef<(changes: Data) => void>(() => {});
  useEffect(() => {
    const update = guestStore(() => window.localStorage, state => {
      setView({...state, ready: true});
    });
    write.current = update;
    const reload = () => update();
    const otherTab = (event: StorageEvent) => {
      if (event.key === GUEST_KEY || event.key === null) reload();
    };
    reload();
    window.addEventListener("storage", otherTab);
    window.addEventListener("pageshow", reload);
    window.addEventListener("focus", reload);
    return () => {
      window.removeEventListener("storage", otherTab);
      window.removeEventListener("pageshow", reload);
      window.removeEventListener("focus", reload);
    };
  }, []);
  return {...view, patch: (changes: Data) => write.current(changes)};
}

export const dateKey=(d=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export function offset(day:string,n:number){return new Date(Date.parse(day+"T12:00:00Z")+n*86400000).toISOString().slice(0,10)}
export function displayDate(day:string,full=false){
 const s=new Date(day+"T12:00:00Z").toLocaleDateString("ru-RU",{timeZone:"UTC",...(full?{weekday:"long"}:{}),day:"numeric",month:"long"});
 return s.charAt(0).toUpperCase()+s.slice(1);
}
export function count(n:number,x:string,y:string,z:string){
 return n+" "+(n%100>=11&&n%100<=14?z:n%10===1?x:n%10>=2&&n%10<=4?y:z);
}
