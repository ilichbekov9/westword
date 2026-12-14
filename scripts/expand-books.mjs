import { readFile, writeFile } from "node:fs/promises";

const source = new URL("../src/lib/reading.json", import.meta.url);
const glosses = JSON.parse(await readFile(new URL("../src/lib/glosses.json", import.meta.url), "utf8"));
const books = JSON.parse(await readFile(source, "utf8"));

const stories = {
  life: [
    ["The room grew quiet after the door closed. A note rested beside the cup, and its simple words stayed in the person's mind. The answer was not complete, but tomorrow no longer seemed impossible.", "Когда дверь закрылась, в комнате стало тихо. Рядом с чашкой лежала записка, и простые слова не выходили у человека из головы. Ответа ещё не было, но завтрашний день уже не казался безнадёжным."],
    ["Outside, the street carried on as usual. A bus stopped, a neighbor waved, and someone laughed near the corner shop. Ordinary sounds made the evening feel less lonely than it had before.", "На улице всё шло своим чередом. Остановился автобус, помахал сосед, а у магазинчика кто-то засмеялся. Обычные звуки помогли пережить вечер не так одиноко, как прежде."],
    ["The next morning brought a small decision. Instead of waiting for the perfect words, the person walked back to the place where the story had begun and said hello first.", "На следующее утро пришлось принять небольшое решение. Вместо того чтобы ждать идеальных слов, человек вернулся туда, где всё началось, и первым поздоровался."],
    ["The other person looked surprised, then smiled. They talked about work, family, and the little mistakes that everyone makes. Soon the difficult question felt easier to ask.", "Собеседник удивился, а потом улыбнулся. Они поговорили о работе, семье и маленьких ошибках, которые случаются у всех. Вскоре задать трудный вопрос стало проще."],
    ["No one made a grand promise. They agreed to meet again, share a meal, and listen more carefully next time. It was a modest plan, but both people meant it.", "Никто не давал громких обещаний. Они договорились встретиться снова, вместе поесть и в следующий раз внимательнее слушать друг друга. План был скромным, зато оба говорили искренне."],
    ["At home, the person placed the note in a book instead of throwing it away. Some messages were worth keeping, not because they solved everything, but because they helped someone take the first step.", "Дома человек положил записку в книгу, а не выбросил её. Некоторые слова стоило сохранить: не потому, что они решали все проблемы, а потому, что помогали сделать первый шаг."],
    ["Days passed, and the small plan became part of the week. A short visit turned into a longer conversation. The old worry did not disappear, yet it no longer had the whole room to itself.", "Прошли дни, и небольшая договорённость стала частью обычной недели. Короткий визит превратился в долгий разговор. Тревога не исчезла, но больше не занимала собой всю жизнь."],
    ["One evening, someone asked what had changed. The answer was simple: nothing changed all at once. People kept showing up, telling the truth, and giving each other time to understand.", "Однажды вечером кто-то спросил, что изменилось. Ответ был прост: ничего не изменилось в один миг. Люди продолжали приходить, говорить правду и давать друг другу время понять её."],
    ["The street looked the same beneath the evening light. The shop still closed at the usual hour, and the bus still ran late. But now there was a familiar face to look for.", "Под вечерним светом улица выглядела по-прежнему. Магазин закрывался в обычное время, а автобус всё так же опаздывал. Но теперь там можно было встретить знакомого человека."],
    ["When the old fear returned, the person read the note again. Its words were not magic. They were a reminder that one honest conversation could open a door to another.", "Когда старый страх вернулся, человек снова перечитал записку. В её словах не было волшебства. Они просто напоминали, что один честный разговор может открыть дверь для следующего."],
    ["By the end of the month, the people had learned each other's habits. They knew who liked coffee, who needed a quiet morning, and who always remembered to ask how the day had gone.", "К концу месяца люди узнали привычки друг друга. Они знали, кто любит кофе, кому нужно спокойное утро и кто всегда спрашивает, как прошёл день."],
    ["The story did not end with a perfect answer. It ended with a table, two cups, and enough time to stay. For the people in the room, that was a good place to begin again.", "История закончилась не идеальным ответом, а столом, двумя чашками и временем, чтобы не спешить. Для людей в комнате это было хорошее место, чтобы начать заново."],
    ["On the following week, each person brought a small piece of news. They listened without checking the clock, and the conversation moved from old worries toward plans they could make together.", "На следующей неделе каждый принёс небольшую новость. Они слушали, не поглядывая на часы, и разговор перешёл от старых тревог к планам, которые можно было строить вместе."],
    ["A difficult day still came from time to time. When it did, a familiar voice answered the phone. No one had to explain everything before the other person understood.", "Трудные дни всё ещё иногда случались. Тогда на звонок отвечал знакомый голос. Не нужно было объяснять всё с самого начала, чтобы тебя поняли."],
    ["The little place by the window became a meeting point. People arrived early, saved a seat, and brought the kind of story that was easier to tell when someone was ready to listen.", "Место у окна стало точкой встречи. Люди приходили заранее, занимали места и приносили истории, которые легче рассказать, когда кто-то готов выслушать."],
    ["One year later, nobody remembered the exact first words. They remembered that someone had stayed, asked another question, and made room for a different answer.", "Год спустя никто уже не помнил первых слов. Все помнили, что кто-то остался, задал ещё один вопрос и оставил место для другого ответа."]
  ],
  cities: [
    ["The city was still waking when the first bus crossed the bridge. Windows caught the pale morning light, and delivery trucks moved slowly through streets that had been loud only hours before.", "Город ещё просыпался, когда первый автобус пересёк мост. Окна поймали бледный утренний свет, а грузовые машины медленно ехали по улицам, которые всего несколько часов назад шумели."],
    ["The traveler checked the paper map again. The station name was familiar, but the road below it was not. A woman nearby noticed the worried look and offered to help.", "Путешественник снова посмотрел на бумажную карту. Название станции было знакомым, а дорога под ним — нет. Женщина рядом заметила тревогу и предложила помочь."],
    ["They walked past a bakery, a small park, and a row of old apartments. Each block had its own sound: a radio, a shop door, or people talking on their way to work.", "Они прошли мимо пекарни, маленького парка и ряда старых домов. У каждого квартала был свой звук: радио, дверь магазина или разговоры людей, спешивших на работу."],
    ["At the corner, the woman pointed toward a tall building with a blue sign. The traveler thanked her, then asked which street led to the river. She knew that one too.", "На углу женщина указала на высокое здание с синей вывеской. Путешественник поблагодарил её и спросил, какая улица ведёт к реке. Эту дорогу она тоже знала."],
    ["The river moved beneath the bridge, carrying bits of light from the windows above. A boat passed slowly. For a moment, the traveler forgot the schedule and watched the water.", "Под мостом текла река, отражая свет окон. Медленно прошла лодка. На мгновение путешественник забыл о расписании и стал смотреть на воду."],
    ["A message arrived from home. The family wanted to know whether the train had been found. The traveler sent a photograph of the river and wrote that the city was kinder than expected.", "Пришло сообщение из дома. Семья хотела узнать, найден ли вокзал. Путешественник отправил фотографию реки и написал, что город оказался приветливее, чем ожидалось."],
    ["By noon, the streets were busy again. A musician played near the station, and people stopped long enough to hear the last part of a song. Someone left a coin beside the open case.", "К полудню улицы снова оживились. У станции играл музыкант, и прохожие ненадолго останавливались послушать песню. Кто-то оставил монету рядом с открытым футляром."],
    ["The traveler found the right platform just before the train arrived. There was time for one last look at the map, then the doors opened and the crowd began to move.", "Путешественник нашёл нужную платформу как раз перед приходом поезда. Оставалось ещё раз посмотреть на карту, затем двери открылись и толпа двинулась вперёд."],
    ["On the ride, the woman from the corner appeared in a photograph on the phone. The traveler had taken the picture without thinking. It showed two strangers laughing beneath the station clock.", "В поездке на телефоне появилось фото женщины с угла. Путешественник сделал снимок не задумываясь. На нём двое незнакомцев смеялись под часами на станции."],
    ["The next stop was farther from the center. Houses grew smaller, gardens appeared, and the sound of traffic faded. The traveler began to understand how many different lives fit inside one city.", "Следующая остановка была дальше от центра. Дома стали ниже, появились сады, а шум машин стих. Путешественник начал понимать, сколько разных жизней умещается в одном городе."],
    ["A child on the train asked where the river went. No one knew for sure. They guessed together, following it on the map until the line disappeared beyond the edge.", "Ребёнок в поезде спросил, куда течёт река. Никто не знал наверняка. Они стали вместе искать её на карте, пока линия не исчезла за краем листа."],
    ["At the end of the journey, the traveler sent another message home. This time there was no question about getting lost. There was a list of places worth seeing together.", "В конце путешествия человек отправил домой ещё одно сообщение. На этот раз в нём не было вопроса о дороге. Там был список мест, которые стоит увидеть вместе."],
    ["The city kept moving after sunset. Lights came on above the shops, and the last bus carried tired people toward their homes. Every window held a different evening.", "После заката город продолжал жить. Над магазинами зажглись огни, а последний автобус повёз уставших людей домой. За каждым окном проходил свой вечер."],
    ["The traveler saved the map, though its corners were soft from being folded. It would be useful again. There were still streets whose names had not been learned.", "Путешественник сохранил карту, хотя её сгибы уже размякли. Она ещё пригодится: оставались улицы, названия которых пока не удалось выучить."],
    ["Before leaving, the traveler returned to the river. The water was higher now, and the bridge was full of people. The city no longer felt like a place for strangers.", "Перед отъездом путешественник вернулся к реке. Воды стало больше, а мост заполнился людьми. Город уже не казался чужим местом."],
    ["The train pulled away slowly. From the window, the traveler watched the station grow smaller and kept one thought for the next visit: there was more to discover.", "Поезд медленно тронулся. Путешественник смотрел в окно, пока станция не стала маленькой, и думал о следующей поездке: впереди ещё многое можно открыть."],
    ["That evening, the traveler wrote down the names of streets and people met along the way. The list was incomplete, but it made the long journey feel like a collection of small welcomes.", "В тот вечер путешественник записал названия улиц и людей, встреченных по пути. Список был неполным, но благодаря ему длинная дорога стала похожа на череду маленьких приветствий."]
  ],
  nature: [
    ["The path became narrow where the trees leaned toward one another. The group slowed down and listened. Wind moved through the leaves, while water ran somewhere below the hill.", "Тропа сузилась там, где деревья склонились друг к другу. Группа замедлила шаг и прислушалась. Ветер шевелил листья, а где-то внизу бежала вода."],
    ["A small bird flew from one branch to another. No one tried to follow it. They stood still until the forest returned to its quiet rhythm.", "Маленькая птица перелетела с ветки на ветку. Никто не стал за ней гнаться. Они стояли неподвижно, пока лес не вернулся к своему тихому ритму."],
    ["The sky changed before the rain began. Clouds covered the sun, and the air grew cold. The hikers checked their bags and shared the last dry jacket.", "Небо изменилось ещё до дождя. Солнце закрыли облака, и воздух стал холодным. Путешественники проверили сумки и поделились последней сухой курткой."],
    ["They found a flat place beside the river and waited under a wide tree. Rain tapped on the branches. Someone opened a book, and another person made tea.", "Они нашли ровное место у реки и переждали дождь под широким деревом. Капли стучали по веткам. Кто-то открыл книгу, а другой заварил чай."],
    ["When the clouds moved away, the water looked brighter. The group packed slowly, leaving the place as they had found it. Even the smallest pieces of paper went back into a bag.", "Когда облака разошлись, вода стала ярче. Группа не спеша собралась и оставила место таким, каким его нашла. Даже самые маленькие бумажки убрали в сумку."],
    ["A track appeared in the soft earth. It was too old to follow, but it showed that another animal had crossed there earlier. The hikers looked around with new attention.", "В мягкой земле показался след. Он был слишком старым, чтобы идти по нему, но показывал: раньше здесь прошло животное. Путешественники стали смотреть по сторонам внимательнее."],
    ["The climb was harder than the map had promised. They stopped often, drank water, and took turns carrying the heavy bag. Nobody had to pretend the hill was easy.", "Подъём оказался труднее, чем обещала карта. Они часто останавливались, пили воду и по очереди несли тяжёлую сумку. Никому не приходилось делать вид, будто путь лёгкий."],
    ["At the top, the trees opened onto a wide view. Far below, the road looked like a thin line. The group sat together and let the silence last.", "Наверху деревья расступились, открыв широкий вид. Далеко внизу дорога казалась тонкой линией. Группа села рядом и позволила тишине продлиться."],
    ["A sudden sound came from the rocks. Everyone turned, then laughed when a loose branch fell against the ground. The forest was full of small surprises.", "Из-за камней донёсся внезапный звук. Все обернулись, а потом засмеялись, когда на землю упала ветка. Лес был полон маленьких неожиданностей."],
    ["The way back felt shorter. They knew which stone was slippery and where the path turned near the water. Experience had changed the place without changing a single tree.", "Обратная дорога казалась короче. Они уже знали, какой камень скользкий и где тропа поворачивает у воды. Опыт изменил их взгляд на место, не изменив ни одного дерева."],
    ["Near the trail, a sign asked visitors to protect the plants. The hikers noticed flowers beside the board and stepped around them carefully.", "У тропы стояла табличка с просьбой беречь растения. Путешественники заметили цветы рядом и осторожно обошли их."],
    ["As evening came, the group reached the road again. The last light rested on the trees. They promised to return, but also understood that the forest did not belong to them.", "К вечеру группа снова вышла к дороге. Последний свет задержался на деревьях. Они обещали вернуться, но понимали: лес им не принадлежит."],
    ["At the bottom of the hill, they checked every bag. The map was dry, the food was safe, and the small pieces of rubbish had been carried away. The path looked untouched.", "У подножия холма они проверили каждую сумку. Карта осталась сухой, еда не испортилась, а мелкий мусор они забрали с собой. Тропа выглядела нетронутой."],
    ["The group shared the last water and sat beside the road. They spoke about the parts they had enjoyed and the moments that had been harder than expected.", "Группа разделила остатки воды и села у дороги. Они вспоминали то, что им понравилось, и моменты, которые оказались сложнее, чем ожидалось."],
    ["A car slowed near the trail. The driver asked if everyone was all right. They smiled, said yes, and pointed toward the sign that marked the way back to town.", "У тропы притормозила машина. Водитель спросил, всё ли в порядке. Они улыбнулись, ответили «да» и указали на знак, показывавший дорогу к городу."],
    ["On the ride home, dust covered their shoes. The forest stayed behind them, quiet beneath the evening sky. Each person carried a different picture of the same walk.", "По дороге домой их обувь покрылась пылью. Лес остался позади, тихий под вечерним небом. У каждого сохранилось своё воспоминание об одной и той же прогулке."],
    ["The next morning, rain returned to the hills. The group looked at the map and chose another path for a future day, when the weather and the time were right.", "На следующее утро над холмами снова пошёл дождь. Группа посмотрела на карту и выбрала другой маршрут — на день, когда погода и время будут подходящими."]
  ],
  space: [
    ["The station moved above the blue curve of Earth. Inside, every tool had a place, and every small movement mattered. The crew checked the window before beginning the next task.", "Станция двигалась над голубым изгибом Земли. Внутри у каждого инструмента было своё место, и каждое движение имело значение. Перед новой задачей экипаж проверил иллюминатор."],
    ["A message from the ground arrived with a short delay. The team read it twice, compared the numbers, and agreed on a careful plan. There was no reason to rush.", "Сообщение с Земли пришло с небольшой задержкой. Команда прочитала его дважды, сверила цифры и согласовала осторожный план. Спешить было незачем."],
    ["Outside, sunlight moved across the metal wall. The shadow changed quickly, then disappeared. One astronaut took a photograph and saved it for the people waiting at home.", "Снаружи солнечный свет скользнул по металлической стене. Тень быстро изменилась и исчезла. Астронавт сделал снимок и сохранил его для тех, кто ждал дома."],
    ["The experiment began with a drop of water. It floated in the air, round and bright. Everyone watched as it touched the surface and held its shape.", "Эксперимент начался с капли воды. Она парила в воздухе, круглая и блестящая. Все смотрели, как капля коснулась поверхности, но сохранила форму."],
    ["A tiny mistake stopped the work. Nothing was broken, yet the numbers no longer matched. The crew checked each step together and found the missing detail.", "Крошечная ошибка остановила работу. Ничего не сломалось, но цифры больше не совпадали. Экипаж вместе проверил каждый шаг и нашёл пропущенную деталь."],
    ["The answer was written in a notebook beside a drawing of the station. A new message went down to Earth. The reply came later, with thanks and another question.", "Ответ записали в блокнот рядом с рисунком станции. На Землю отправили новое сообщение. Позже пришёл ответ со словами благодарности и ещё одним вопросом."],
    ["During the next orbit, the crew saw a storm over the ocean. White clouds spread across the dark water. No one spoke for a moment.", "На следующем витке экипаж увидел шторм над океаном. Белые облака растянулись над тёмной водой. На мгновение все замолчали."],
    ["The station was small, but the work connected many people. Scientists waited for the results, families followed the schedule, and teachers planned lessons around each new discovery.", "Станция была маленькой, но работа объединяла многих людей. Учёные ждали результатов, семьи следили за расписанием, а учителя строили уроки вокруг новых открытий."],
    ["One evening, the lights went quiet for a second. The crew checked the panel and found a loose switch. A simple repair brought the familiar sound back.", "Однажды вечером свет на секунду погас. Экипаж проверил панель и нашёл плохо закреплённый выключатель. Простая починка вернула привычный звук."],
    ["Before sleep, each person wrote one line about the day. Some wrote about numbers, others about the view. All of them mentioned the team.", "Перед сном каждый написал одну строчку о прошедшем дне. Одни упомянули цифры, другие — вид из окна. Все написали о команде."],
    ["The next morning began with another question from the ground. This time the answer was already clear. The crew sent it down and prepared the next experiment.", "Следующее утро началось с нового вопроса с Земли. На этот раз ответ уже был ясен. Экипаж отправил его вниз и приготовился к следующему эксперименту."],
    ["Far below, the city lights appeared one by one. The station crossed the night side of the planet, carrying its quiet work into another day.", "Далеко внизу один за другим зажглись огни городов. Станция пересекла ночную сторону планеты, продолжая свою тихую работу."],
    ["The final report included every measurement, even the ones that did not fit the first idea. The team on the ground checked the pages and sent back a new set of questions.", "В итоговый отчёт вошли все измерения, даже те, что не совпали с первой идеей. Команда на Земле проверила страницы и прислала новые вопросы."],
    ["The crew saved a copy of the experiment beside the earlier notes. A future team might use the results, improve the method, and find an answer that no one could see yet.", "Экипаж сохранил копию эксперимента рядом с прежними записями. Будущая команда сможет использовать результаты, улучшить метод и найти ответ, который пока никому не виден."],
    ["Before the next work day, everyone checked the equipment once more. The small repair held, the instruments were ready, and the station moved steadily above the bright edge of Earth.", "Перед следующим рабочим днём все ещё раз проверили оборудование. Починка выдержала, приборы были готовы, а станция ровно двигалась над светлым краем Земли."],
    ["A new message arrived from a school below. The students had drawn the station and asked what the crew could see at night. The reply described the lights along the coast.", "Снизу пришло новое сообщение из школы. Ученики нарисовали станцию и спросили, что экипаж видит ночью. В ответе рассказали об огнях вдоль берега."],
    ["The work continued in careful steps. Each result joined the next question, and each answer returned to people on the ground. The distance was great, but the project belonged to everyone.", "Работа продолжалась осторожными шагами. Каждый результат помогал задать следующий вопрос, а каждый ответ возвращался к людям на Земле. Расстояние было огромным, но проект принадлежал всем."]
  ],
  mystery: [
    ["The room was empty when they returned, but the chair had moved. A thin line of dust marked where it had stood. Someone had been there after all.", "Когда они вернулись, комната была пуста, но стул сдвинули. Тонкая полоска пыли показывала, где он стоял. Значит, кто-то всё-таки был здесь."],
    ["They looked at the door, then at the window. Both were closed. The key remained in the same place, and nothing else seemed missing.", "Они посмотрели на дверь, потом на окно. Оба были закрыты. Ключ лежал на прежнем месте, и больше ничего не пропало."],
    ["A note appeared under the old book. It held only a date and a name. The writing looked familiar, though no one could say why.", "Под старой книгой нашлась записка. На ней были только дата и имя. Почерк казался знакомым, но никто не мог объяснить почему."],
    ["They compared the date with the papers in the drawer. One page had a different mark beside it. That small detail changed the order of the whole story.", "Они сравнили дату с бумагами в ящике. На одном листе рядом стояла другая отметка. Эта мелочь изменила порядок всей истории."],
    ["The neighbor remembered hearing a sound after midnight. It came once, stopped, then came again. At the time, it had seemed like a pipe in the wall.", "Сосед вспомнил, что после полуночи слышал звук. Он прозвучал один раз, стих, а потом повторился. Тогда это показалось шумом трубы в стене."],
    ["No one wanted to guess too soon. They made a list of what they knew and left the rest blank. A good question was better than a quick answer.", "Никто не хотел торопиться с догадкой. Они записали всё известное, а остальное оставили пустым. Хороший вопрос был полезнее быстрого ответа."],
    ["The key did not fit the front door. It opened a small box behind the desk. Inside were two photographs and a letter folded into four parts.", "Ключ не подошёл к входной двери. Зато он открыл маленькую коробку за столом. Внутри лежали две фотографии и письмо, сложенное вчетверо."],
    ["The faces in the pictures were younger, but easy to recognize. The letter explained why one person had left and why another had stayed.", "Лица на фотографиях были моложе, но их легко было узнать. В письме объяснялось, почему один человек уехал, а другой остался."],
    ["They read the letter slowly. Some words were hard to accept, but every detail matched the dates in the drawer. The mystery had begun long before anyone noticed it.", "Они медленно прочитали письмо. Некоторые слова было трудно принять, но все детали совпадали с датами в ящике. Загадка началась задолго до того, как её заметили."],
    ["A knock at the door made everyone stop. The neighbor stood outside with one more page. It had been kept in a coat pocket for years.", "Стук в дверь заставил всех замолчать. На пороге стоял сосед с ещё одной страницей. Она много лет хранилась в кармане пальто."],
    ["The last page did not solve every problem. It showed who had made the first choice, and what that choice had cost. The people in the room finally understood the silence.", "Последняя страница не решила всех проблем. Она показала, кто сделал первый выбор и чего он стоил. Люди в комнате наконец поняли причину молчания."],
    ["They put the papers back in order and opened the window. Morning light reached the desk. The room was still full of questions, but none of them felt frightening now.", "Они разложили бумаги по порядку и открыли окно. Утренний свет упал на стол. В комнате всё ещё оставались вопросы, но теперь ни один не пугал."],
    ["The neighbor returned the key and asked whether the letter had helped. The answer was yes, though the truth had made the story more difficult before it made anything easier.", "Сосед вернул ключ и спросил, помогло ли письмо. Ответ был «да», хотя правда сначала усложнила историю и только потом помогла разобраться."],
    ["They made copies of each page and put the originals in a safe place. No one wanted the small marks or dates to disappear before the rest of the family could read them.", "Они сделали копии каждой страницы, а оригиналы убрали в надёжное место. Никто не хотел потерять отметки и даты, пока их не прочтут остальные родственники."],
    ["A week later, another person arrived with a photograph. It showed the same room from a different year. A new detail appeared beside the window.", "Через неделю пришёл ещё один человек с фотографией. На ней та же комната была снята в другой год. У окна появилась новая деталь."],
    ["This time they knew not to rush. They compared the picture with the old note, asked careful questions, and waited until every person had a chance to answer.", "На этот раз они не стали торопиться. Они сравнили снимок со старой запиской, задали точные вопросы и дали каждому возможность ответить."],
    ["The mystery changed the way the family spoke about the past. Some memories were still painful, but they no longer had to be carried alone or hidden in a drawer.", "Загадка изменила то, как семья говорила о прошлом. Некоторые воспоминания всё ещё причиняли боль, но их больше не нужно было скрывать в ящике и хранить в одиночку."]
  ],
  fiction: [
    ["The old hall was quiet when the messenger arrived. A letter rested in both hands, sealed with a mark no one had seen for many years.", "В старом зале было тихо, когда прибыл гонец. В руках он держал письмо с печатью, которую много лет никто не видел."],
    ["The ruler asked the guests to wait. Before making a choice, everyone would hear the same story. The youngest person in the room was invited to speak first.", "Правитель попросил гостей подождать. Прежде чем принять решение, все должны были услышать одну и ту же историю. Первым говорить пригласили самого молодого гостя."],
    ["The story began with a small promise beside a river. A traveler had carried it from one town to another, keeping it safe through rain, wind, and a long winter.", "История начиналась с небольшого обещания у реки. Путешественник пронёс его через города, дождь, ветер и долгую зиму."],
    ["Some guests believed the promise was foolish. Others remembered the person who had made it. The messenger listened without interrupting and waited for the right moment.", "Некоторые гости считали обещание глупым. Другие помнили человека, который его дал. Гонец слушал, не перебивая, и ждал подходящего момента."],
    ["Then the oldest guest opened a wooden box. Inside was a simple ring, dark with age. The same mark appeared on the letter beside the ruler.", "Тогда самый старый гость открыл деревянную шкатулку. Внутри лежало простое кольцо, потемневшее от времени. Та же метка стояла на письме у правителя."],
    ["The room filled with questions. The messenger answered only what was known. The rest had to be discovered by the people who lived with the choice.", "Комнату наполнили вопросы. Гонец отвечал только на то, что знал. Остальное предстояло узнать тем, кому жить с принятым решением."],
    ["Outside, the wind moved through the garden. A bell rang once from the tower, and every guest turned toward the open door.", "Снаружи ветер прошёл по саду. Один раз прозвенел колокол в башне, и все гости повернулись к открытой двери."],
    ["The youngest guest stepped forward. The answer was not a speech or a command. It was an offer to travel together and learn what had happened.", "Молодой гость вышел вперёд. Ответом стала не речь и не приказ, а предложение отправиться вместе и выяснить, что произошло."],
    ["No one knew how long the road would be. They packed food, paper, and a lantern. Each person chose one thing to carry for the others.", "Никто не знал, сколько продлится дорога. Они собрали еду, бумагу и фонарь. Каждый выбрал вещь, которую понесёт для остальных."],
    ["At dawn, the group crossed the bridge. The river below held the first light of morning. Behind them, the old hall stood open, ready for their return.", "На рассвете группа перешла мост. Река внизу отражала первый утренний свет. Позади остался старый зал с открытыми дверями, готовый дождаться их возвращения."],
    ["The journey brought small tests before any great danger. They shared a meal, helped a stranger, and learned to trust a voice different from their own.", "Прежде чем встретить большую опасность, путники прошли через небольшие испытания. Они разделили еду, помогли незнакомцу и научились доверять голосу, непохожему на их собственный."],
    ["When night came, they made a fire and read the letter again. Its final line pointed toward a place beyond the hills, where the next part of the story waited.", "С наступлением ночи они развели огонь и снова прочитали письмо. Последняя строка указывала на место за холмами, где ждала следующая часть истории."],
    ["The road became steep after the river. Each traveler carried one bag, and no one walked far ahead. They had learned that a group could move only as fast as its slowest member.", "После реки дорога стала крутой. Каждый путник нёс сумку, и никто не уходил далеко вперёд. Они поняли, что группа движется со скоростью самого медленного участника."],
    ["At a small village, an old woman recognized the mark on the letter. She did not know the whole story, but she remembered where the messenger had gone.", "В маленькой деревне пожилая женщина узнала знак на письме. Она не знала всей истории, но помнила, куда отправился гонец."],
    ["The travelers stayed until morning. They shared food with the people in the village and listened to stories about the road beyond the hills.", "Путники остались до утра. Они поделились едой с жителями деревни и послушали рассказы о дороге за холмами."],
    ["Before they left, the old woman gave them a map. Its lines were faint, and one corner was missing. Still, it showed a safe path through the mountains.", "Перед отъездом пожилая женщина отдала им карту. Линии на ней побледнели, а уголок оторвался. Но карта всё ещё показывала безопасный путь через горы."],
    ["The group thanked her and began the climb together. The letter was no longer only a message from the past. It had become a promise they could keep for one another.", "Группа поблагодарила её и вместе начала подъём. Письмо стало не просто посланием из прошлого, а обещанием, которое они могли выполнить друг для друга."]
  ]
};

const extraTranslations = {
  heart: "сердце", mountain: "гора", kindness: "доброта", true: "правдивый",
  quickly: "быстро", yesterday: "вчера", whose: "чей", towards: "по направлению к",
  upon: "на", unless: "если не", nor: "и не", not: "не", being: "будучи",
  shall: "будет", must: "должен", ought: "следует", dare: "осмеливаться",
  "person's": "человека", complete: "полный", lonely: "одинокий", decision: "решение",
  begun: "начался", hello: "привет", surprised: "удивлённый", mistakes: "ошибки",
  makes: "делает", promise: "обещание", modest: "скромный", solved: "решённый",
  truth: "правда", fear: "страх", reminder: "напоминание", honest: "честный",
  habits: "привычки", begin: "начинать", slowed: "замедлился", rhythm: "ритм",
  hikers: "путешественники", drank: "пили", pretend: "притворяться", slippery: "скользкий",
  experience: "опыт", protect: "защищать", belong: "принадлежать", waking: "просыпаться",
  trucks: "грузовики", thanked: "поблагодарил", kinder: "добрее", musician: "музыкант",
  traffic: "движение", incomplete: "неполный", journey: "путешествие", welcomes: "приветствия",
  curve: "изгиб", movement: "движение", mattered: "имело значение", delay: "задержка",
  compared: "сравнил", rush: "спешить", orbit: "орбита", spread: "распространились",
  connected: "объединил", teachers: "учителя", switch: "выключатель", remained: "оставался",
  papers: "бумаги", drawer: "ящик", mark: "отметка", hearing: "слышать", guess: "догадываться",
  folded: "сложенный", younger: "моложе", dates: "даты", mystery: "загадка",
  mentioned: "упомянул", prepared: "подготовился", knock: "стук", choice: "выбор",
  frightening: "пугающий", messenger: "гонец", sealed: "запечатанный", youngest: "самый молодой",
  safe: "безопасный", believed: "верил", foolish: "глупый", interrupting: "перебивая",
  tower: "башня", command: "приказ", offer: "предложение", travel: "путешествовать",
  lantern: "фонарь", danger: "опасность", trust: "доверие", following: "следующий",
  checking: "проверяя", toward: "к", plans: "планы", difficult: "трудный",
  explain: "объяснять", understood: "понял", right: "правильный", voice: "голос",
  answered: "ответил", phone: "телефон", point: "точка", meeting: "встреча",
  arrived: "прибыл", saved: "сохранил", seat: "место", brought: "принёс",
  ready: "готовый", listen: "слушать", following: "следующий", year: "год",
  learned: "узнал", would: "бы", could: "мог", still: "всё ещё", whole: "весь",
  place: "место", small: "маленький", great: "великий", edge: "край",
  carried: "нёс", dry: "сухой", shared: "разделил",
  stayed: "остался", family: "семья", history: "история", time: "время",
  other: "другой", next: "следующий", same: "тот же", one: "один",
  worries: "тревоги", rubbish: "мусор", untouched: "нетронутый", enjoyed: "понравился",
  moments: "моменты", seeing: "увидеть", shops: "магазины", corners: "углы",
  measurement: "измерение", improve: "улучшить", instruments: "приборы",
  steadily: "ровно", described: "описал", originals: "оригиналы",
  memories: "воспоминания", painful: "болезненный", hidden: "скрытый",
  steep: "крутой", slowest: "самый медленный", member: "участник",
  travelers: "путешественники", mountains: "горы"
};
const normalize = text => text.toLowerCase().replaceAll("’", "'");
const countWords = text => text.match(/[a-zA-Z]+(?:[’'-][a-zA-Z]+)*/g)?.length || 0;
const dictionary = Object.fromEntries(Object.entries(glosses).map(([word, meaning]) => [normalize(word), meaning]));
const missingWords = new Set();
const badCounts = [];

for (const book of books) {
  const existing = book.pages.flat().reduce((total, paragraph) => total + countWords(paragraph.en), 0);
  if (existing >= 500) continue;
  const sourceStory = stories[book.topic] || stories.life;
  const additions = [];
  let total = existing;
  for (let i = 0; total < 580 && i < sourceStory.length; i++) {
    const [en, ru] = sourceStory[i];
    additions.push({ en, ru });
    total += countWords(en);
  }
  if (total < 500 || total > 700) badCounts.push(`${book.id}=${total}`);
  const translations = {};
  for (const paragraph of additions) {
    for (const word of paragraph.en.match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*/g) || []) {
      const key = normalize(word);
      translations[key] ||= dictionary[key] || extraTranslations[key];
      if (!translations[key]) missingWords.add(key);
    }
  }
  for (let i = 0; i < additions.length; i += 3) {
    const page = additions.slice(i, i + 3);
    page[0].translations = translations;
    book.pages.push(page);
  }
}

if (missingWords.size || badCounts.length) {
  throw new Error(`${missingWords.size ? `Missing translations: ${[...missingWords].join(", ")}` : ""}${badCounts.length ? `; out of range: ${badCounts.join(", ")}` : ""}`);
}
await writeFile(source, `${JSON.stringify(books, null, 1)}\n`);
