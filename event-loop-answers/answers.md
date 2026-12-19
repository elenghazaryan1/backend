1. What was the C10k problem, and why did the "one thread per request" model of
   servers like Apache struggle with it?
   C10k problem-ը նշանակում է միանգամից 10.000 զուգահեռ միացում անել single server-ով:
   Խնդիր ծագեց apache-ի մոտ,որը ամեն request-ի համար նոր thread էր ստեղծում,որն էլ իր հերթին համակարգչի մեջ շատ տեղ էր զբաղեցնում, մեծ ծանրաբեռնվածություն էր ստեղծում և հազարավոր օգտատերերի միաժամանակ միանալուց սերվերը ուղղակի չէր արձագանքում:

2. What did Ryan Dahl notice about the Flickr upload progress bar, and what idea did it
   give him?
   Նա նկատեց, որ flickr-ում օգտատերը կարող է տեսնել վերբեռնման առաջընթացը առանց էջը թարմացնելու, և դրանից ելնելով ստեղծեց սերվեր որը ղեկավարում էր ասինխրոն գործողությունները և ուղարկեր օգտատիրոջը պատասխան առանց սերվերը բլոկավորելու: (event-driven and non-blocking architecture)

3. Node.js did not write its own JavaScript engine. Which engine does it use, who
   created it, and why was it a good choice in 2009?
   Node.jsը օգտագործում էր արդեն գույություն ունեցող V8 JS Engine-ը,որը ստեղծել էր google-ը: Նա ընտրեց V8-ը,քանի որ այն just-in time compilator էր,ու արագ էր կոդը կատարում:

4. Why was the creation of npm in 2010 so important for Node.js?
   npm-ի ստեղծումը այնքանով էր լավ Node.js-ի համար,որովհետև այն թույլ էր տալիս տեղադրել պատրաստի գրադարաններ և package-ներ,կառավարել կախվածությունները և կարողանալ նաև հեշտությամբ կիսվել պատրաստի մոդուլներով:

5. Before Node.js, the web was split into "two worlds". What were they, and what
   changed after Node.js?
   Մինչև Node.js-ի ստեղծումը գոյություն ուներ 2 կողմ ` Frontend ու Backend:Frontend-ը գրվում էր js-ով,իսկ Backend-ը Java,Python,PHP և այլ լեզուներով: Իսկ node.js-ը հնարավորություն տվեց նաև backend-ը գրել js-ով,ինչից էլ սկսվեց full stack js մոդելը:

6. Explain the role of each folder in the Node.js repository: lib/ , src/ and deps/ .
   Which language is mainly used in each?
   lib/-ում գտնվում է Node.js-ի js-ով գրված հիմնական գրադարանը(օրինակ fs,http,path):
   src/-ում գտնվում է ներքին կոդը (հիմնականում C++-ով),որը կապում է js-ը OS-ի,engine-ի և libuv գրադարանին:
   deps/-ում գտնվում են արտաքին կախվածությունները, այլ նախագծերից վերցված գրադարանները,որոնք օգտագործում է Node.js-ը:

7. What is libuv, and why is it often called the "heart" of Node.js?
   libuv-ը C լեզվով գրված գրադարան է, որը ապահովում է Node.js-ի asynchronous և non-blocking աշխատանքը։Այն
   կառավարում է event loop-ը,file I/O գործողությունները,ցանցային հարցումները,thread pool-ը և այլն:

8. Describe the path of fs.readFile('text.txt') through the three layers, from your
   JavaScript code to the operating system and back.
   սկզբում կանչում ենք fs.readFile(),հետո Node.js-ի ներքին C++ մեխանիզմները գործողությունները փոխանցում է libuv-ին:
   Libuv-ը ֆայլային գործողությունները կատարում է thread pool-ի միջոցով դիմելով OS-ին: Կարդալուց հետո արդյունքը վերադարձվում է Node.js-ին,հետո event loop-ի միջոցով կանչվում է callback function-ը:

9. Why did Ryan Dahl later create Deno? Name one difference from Node.js.
   Ryan Dahl-ը ստեղծեց Deno-ն,քանի որ գտնում էր ,որ Node.js-ի մեջ շատ բացթողումներ և սահմանափակումներ կան:
   Deno-ի ամենակարևոր առանձնահատկությունը անվտանգությունն է:

10. In your own words: what does non-blocking I/O mean? Give one everyday example
    (not from computers).
    Non-blocking I/O նշանակում է, որ երբ որևէ գործողություն ժամանակ է պահանջում, ծրագիրը պարտադիր չէ սպասի դրա
    ավարտին մյուս գործողությունները կատարելուց առաջ։ Օրինակ ռեստորանում երբ մատուցողը գրանցում է պատվերը,այն
    փոխանցում է խոոհանոցին,իսկ հետո սպասարկում մեկ այլ հաճախորդի ու պատվերը կրկին փոխանցում խոհանոց,երբ
    պատրաստ է լինում ինչ որ հաճախորդի պատվերը,մատուցողը այն վերցնում է խոհանոցից և փոխանցում հաճախորդին:
    Այսինքն մատուցողը չի սպասում ,որ մեկի պատվերը լինի նոր մյուսին սպասարկի:
