import usage from "./usage.json";
import books from "./reading.json";
import glosses from "./glosses.json";

export {books};
export type Book = (typeof books)[number];
export const coverOf=(b:Book)=>"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640"><rect width="480" height="640" fill="${b.color}"/><path d="M0 450 175 290l98 90 83-125 124 105v280H0Z" fill="#ffffff" fill-opacity=".16"/><circle cx="345" cy="145" r="72" fill="#ffffff" fill-opacity=".2"/></svg>`);
export const normalize=(s:string)=>s.toLowerCase().replaceAll("’","'");
export const termKeys=Object.keys(glosses);
const definitions:Record<string,string>=glosses;
export const meaning=(s:string)=>definitions[normalize(s)];
export const wordsIn=(s:string)=>s.match(/[a-zA-Z]+(?:[’'-][a-zA-Z]+)*/g)||[];
export const splitText=(s:string)=>s.split(/([a-zA-Z]+(?:[’'-][a-zA-Z]+)*)/);
const phrases:Record<string,string>={
 "two coffees":"два стаканчика кофе","my face is hot":"у меня горят щёки","can we sit with you":"можно с тобой сесть?","are you still up":"ты ещё не спишь?","where should i leave":"где мне оставить","could you give me a hand":"вы не могли бы мне помочь?","on my first day":"в первый день","my last shot":"последний кадр","every other morning":"через день по утрам","one last delivery":"ещё один, последний заказ","one last":"ещё один, последний","i was ready":"я был готов","wanted it to be":"хотела, чтобы это было","you're doing it again":"ты опять это делаешь","i got tired":"я уставала","forget what i said":"забудь, что я говорил","got the owner to let us":"договорилась с владельцем, чтобы нам разрешили","my sales pitch":"моя презентация для клиентов","climbed to six minutes":"выросло до шести минут","in smaller letters":"более мелкими буквами","no sleeve":"без конверта","the rest of the song":"остальная часть песни",
 "los angeles":"Лос-Анджелес","new in":"недавно в этом месте","every morning":"каждое утро","coffee shop":"кофейня","by the window":"у окна","say hi":"поздороваться","look at":"посмотреть на","in front of":"перед, впереди","only want one":"хочу только один","oh right":"ой, точно","for an hour":"целый час","the next morning":"на следующее утро","go back":"вернуться","at the beach":"на пляже","going for a walk":"иду гулять","see you":"увидимся","at five":"в пять часов","sits down":"садится","phone number":"номер телефона","are you lost":"ты заблудился?","look for":"искать","i think i am":"кажется, да","next to":"рядом с","run after":"побежать за","good dog":"молодец, хороший пёс",
 "go home":"идти домой","lit up":"загорелся, засветился","last delivery":"последний заказ","picked up":"забрал","a bottle of":"бутылка чего-либо","movie theater":"кинотеатр","sunset boulevard":"бульвар Сансет","used to":"раньше, бывало","take me there":"водить меня туда","on fridays":"по пятницам","three years ago":"три года назад","front doors":"входные двери","come around back":"обойди здание сзади","sorry about":"извини за","give me a hand":"помочь мне","on the screen":"на экране","was holding his hand":"держал его за руку","making a film":"снимать фильм","for years":"много лет","in line":"в очереди","can i get":"можно мне","turned off":"выключил","still up":"всё ещё не спишь","going to the movies":"идём в кино",
 "film camera":"плёночный фотоаппарат","new york":"Нью-Йорк","took pictures":"фотографировала","by christmas eve":"к кануну Рождества","christmas eve":"канун Рождества","one photo left":"остался один кадр","in the air":"в воздухе, над головой","started to snow":"пошёл снег","i was freezing":"я ужасно замёрзла","pizza place":"пиццерия","warm up":"согреться","a little":"немного","right above":"прямо над","sat down":"сел, присел","it fits":"подходит","take a picture":"сфотографировать","last shot":"последний кадр","a week later":"неделю спустя","looked at":"посмотрела на","for a long time":"долгое время","my own face":"своё лицо",
 "night shift":"ночная смена","as a server":"в роли официанта","a stack of":"стопка чего-либо","pointed at":"показала на","keep it open":"оставляй свободным","half past eleven":"половина двенадцатого","a line out the door":"очередь тянулась на улицу","checked with":"уточнил у","shook her head":"покачала головой","how much":"сколько","make in tips":"заработать на чаевых","came out":"получилось, вышло","i meant it to":"я хотел","an hour":"в час","at midnight":"в полночь","delivery driver":"курьер","came in":"вошёл","pick up":"забрать","plugged in":"подключил к питанию","i've got":"у меня есть","across from":"напротив","by two":"к двум часам","security guard":"охранник","none of them":"никто из них","break room":"комната отдыха","where else":"где ещё","at this hour":"в такой час","rent to pay":"надо платить за жильё","give up":"уступить","had a turn":"тоже была очередь","you're up":"твоя очередь","reached for":"потянулся за","i mean":"я имею в виду","all night":"за всю ночь",
 "in under":"меньше чем за","best time":"лучшее время","every time":"каждый раз","got tired":"уставала","would say":"обычно говорил","what to do":"что делать","showing up":"появляться, приходить","joking around":"шутить, дурачиться","for the first time":"впервые","running shoes":"беговые кроссовки","two weeks early":"на две недели раньше срока","tying my shoes":"завязывала шнурки","doing great":"всё отлично","finish line":"финишная черта","hold on to":"подержать, сохранить у себя","stay close to":"держаться рядом с","falling behind":"отставать","waved me on":"махнул мне, чтобы я бежала дальше","looked down":"посмотрела вниз","on each wrist":"на каждом запястье","nearly missed":"чуть не пропустила","the rest of the way":"оставшуюся часть пути","looking down":"опуская взгляд","out of breath":"запыхавшись","whole thing":"вся эта история","hours of sleep":"часов сна","have you seen":"ты не видел?",
 "reply button":"кнопка «Ответить»","ran a small repair shop":"управляла маленькой мастерской","repair shop":"ремонтная мастерская","east hollywood":"Восточный Голливуд","the same":"один и тот же","on saturdays":"по субботам","out back":"позади здания","ai assistant":"помощник на основе ИИ","insisted on":"настояла на","take over":"взять управление на себя","within a month":"за месяц","average response time":"среднее время ответа","response time":"время ответа","at the top of":"в начале, вверху","sales pitch":"презентация для продажи продукта","kept pressing":"продолжала нажимать","respond to":"ответить на","having trouble":"испытывать трудности","letting go of":"отказываться от, отпускать","turn it off":"отключи это","front desk":"стойка обслуживания","walked in":"вошёл","paper bag":"бумажный пакет","by noon":"к полудню","parking spots":"парковочные места","went through":"просмотрел, разобрал","stepped in":"вмешивалась","needed a favor":"нуждался в услуге","hadn't quite meant":"не совсем это имели в виду","of course":"конечно","i'd just like":"я просто хотел бы","a few":"несколько","go straight out":"отправиться сразу","a second look":"повторная проверка","a month later":"месяц спустя","climbed to":"выросло до","took the number out of":"убрал цифру из","first slide":"первый слайд","where to start":"с чего начать",
 "side b":"сторона Б","cardboard box":"картонная коробка","along with":"вместе с","a dozen":"дюжина","asked for":"спрашивали, просили","in years":"за много лет","strip of":"полоска чего-либо","street address":"адрес на улице","just before":"перед самым","happened to be":"так вышло, что","flipped the sign":"перевернула табличку","put the record on":"поставила пластинку","cash register":"кассовый аппарат","pulled away from":"отъехал от","under her breath":"тихонько, себе под нос","would have recognized":"узнала бы","she'd been gone":"её уже не было в живых","just as":"как раз когда","backed up":"сдал назад","a series of":"череда","by morning":"к утру","dozens of":"десятки","every single one":"каждый без исключения","delivery van":"фургон для доставки","showed up":"появился, зашёл","i'd bothered":"я удосужилась","the other side":"другая сторона","this time":"на этот раз","sounded like":"звучал","to my surprise":"к моему удивлению","joined in":"подхватил песню","wrote down":"записала","you'd have to":"тебе пришлось бы","made up":"придумала","running late":"опаздывал","turned the paper over":"перевернула лист","first line":"первая строчка","came easily":"легко пришла в голову","flip a record":"перевернуть пластинку"
};
export type Chunk={start:number,end:number,english:string,russian:string};
const extras:Record<string,string>=usage.phrases;
const byTopic:Record<string,Record<string,string>>=usage.byTopic;
export function phrasesIn(line:string,book?:Book){
 const actual=wordsIn(line), keys=actual.map(normalize);
 const found:(Chunk|undefined)[]=new Array(keys.length);
 for(let size=6;size>1;size--)for(let start=0;start+size<=keys.length;start++){
   const end=start+size;
   const key=keys.slice(start,end).join(" ");
   const russian=key==="an hour"&&line.includes("got an hour")?"час":(phrases[key]||extras[key]);
   if(!russian||found.slice(start,end).some(Boolean))continue;
   const english=actual.slice(start,end).join(" ");
   if(normalize(english)==="a little"&&!normalize(line).includes("a little."))continue;
   if(!normalize(line).includes(normalize(english)))continue;
   found.fill({start,end,english,russian},start,end);
 }
 return found;
}
export function inContext(term:string,line:string,b:Book){
 const w=normalize(term);
 if(b.kind!=="original")return byTopic[b.topic]?.[w]||meaning(w);
 if(w==="blue" && term==="Blue" && b.id==="a1-1")return "Блу · кличка собаки";
 if(w==="blue" && line.includes("name on it"))return "Блу · кличка собаки";
 if(w==="blue" && line.includes("Blue runs"))return "Блу · кличка собаки";
 if(w==="ran" && line.includes("repair shop"))return "управляла, руководила";
 if(w==="left" && b.id==="a2-3")return line.startsWith("One Photo")?"остался":"осталось";
 if(w==="like" && line.includes("sounded"))return "как";
 if(w==="like" && line.includes("I’d just like"))return "хотела бы";
 if(w==="line" && line.includes("verse"))return "строчка";
 if(w==="i'd" && !line.includes("I’d just like"))return "я · сокращение от I had";
 if(w==="she'd" && line.includes("been gone"))return "она · сокращение от she had";
 if(w==="glass" && line.includes("glass." )&&b.id==="b1-4")return "стакан";
 if(w==="hand"&&line.includes("give me a hand"))return "помощь";
 if(w==="after"&&line.includes("run after"))return "за, вдогонку";
 if(w==="order"&&line.includes("delivery"))return "заказ";
 if(w==="used" && line.includes("last shot"))return "использовала, потратила";
 if(w==="on"&&line.includes("Fridays"))return "по";
 if(w==="lit")return "загорелся · прошедшая форма light";
 if(w==="turned"&&line.includes("turned off"))return "выключил · в сочетании turned off";
 if(w==="turned"&&line.includes("paper over"))return "перевернула";
 if(w==="up"&&line.includes("still up"))return "не спишь · в сочетании still up";
 if(w==="glass"&&b.id==="a2-3")return "стекло";
 if(w==="picked"&&line.includes("picked up"))return "забрал · в сочетании picked up";
 if(w==="reached"&&line.includes("chorus"))return "дошла до";
 if(w==="had"&&line.includes("had one photo"))return "у меня был";
 if(w==="little"&&line.includes("a little."))return "немного";
 if(w==="freezing")return "очень сильно мёрзнуть";
 if(w==="right"&&line.includes("right above"))return "прямо, как раз";
 if(w==="shift"&&line.includes("had changed"))return "смена";
 if(w==="theater"&&b.id==="a2-2")return "кинотеатр";
 if(w==="just"&&line.includes("just before"))return "прямо, как раз";
 if(w==="use"&&line.includes("to let us use"))return "пользоваться";
 if(w==="did"&&line.includes("before I did"))return "здесь заменяет слово owned · владела";
 if(w==="record")return "виниловая пластинка";
 if(w==="has"&&line.includes("a blue bag"))return "у него есть";
 if(w==="time"&&line.includes("nineteen"))return "время, результат";
 if(w==="last"&&line.includes("last shot"))return "последний";
 if(w==="where"&&line.includes("where it was"))return "там, где";
 if(w==="sister")return "сестра";
 if(w==="one"&&line.includes("single"))return "один из них";
 return meaning(term);
}
