1.  1.1 Why does arguments exist at the top of a file? What are the 5 arguments, in order?
    1.2. What are arguments[3] and arguments[4] ?

    սկզբում կտպի 5,դա common JS ֆունկցիայի արգումենտների քանակն է
    հետո arg 3: .../Desktop/JavaScript.homeworks/backend/experiments/wrapper.js (մեր **filename-ը)
    arg 4: .../Desktop/JavaScript.homeworks/backend/experiments (մեր **dirname-ը)
    'this === module.exports',true

1.3. A return at the top level of a file is normally a syntax error. Why does it work here?
commonJS ֆունկցիան ստանում է 5 արգումենտ exports,require,modules,**filename,**dirname
ինչպես գիտենք commonJS ֆայլի ամբողջ պարունակությունը wrap է արված մեկ այլ ֆունկցիայի մեջ,դրա համար էլ returnը syntax error չի տալիս

1.4. Is secret available in other files? Why not?
secret-ը հասանելի չէ այլ ֆայլերից, որովհետև Node.js-ում յուրաքանչյուր CommonJS մոդուլ ունի իր սեփական Module Scope-ը։ var-ով հայտարարված փոփոխականը միայն տվյալ մոդուլի function scope-ի մեջ է և չի դառնում գլոբալ։ Այլ մոդուլների հետ տվյալներ փոխանցելու համար օգտագործում ենք module.exports և require()։

2.  2.1. What does each module export? Explain c.js and d.js carefully.
    a.js exports {hello: 'hi}
    b.js exports { hello: 'hi}
    c.js {}, քանի որ export-ը վերասահմանելիս module exports-ը չի փոխվում
    d.js {second: 2}, քանի որ module.exportsը վերասահմանում է և նախորդ գրածը export չի լինում

2.2. Write one rule in your own words: when is it safe to use exports , and when must you
use module.exports
module.exportը լավ է օգտագործել ,երբ որ ուզում ենք լրիվ ջնջվի նախորդ export-ները ու գրվի միայն նորը, իսկ եթե ուզում ենք նախորդները չկորցնել օգտագործում ենք exports

3.  3.1.How many times was "counter.js is running" printed before deleting the cache? Why?
    1 անգամ է տպում,քանի որ առաջին require-ից հետո այն node.jsը պահում է require.cache-ում:Երկրորդ require-ի ժամանակ արդեն նորից չի բացում ֆայլը ,այլ օգտվում է cache-ից:
    3.2.Why does c2.increment() return 3?
    Քանի որ երկուսն էլ նույն օբյեկտին են հղվում,ու երբ որ c2ը կանչում ենք c1ի countը արդեն 2 էր:
    3.3.What changed after deleting from require.cache ? What are the keys of
    require.cache ?
    Cache-ը ջնջելուց հետո նորից require է անում և ստեղծում նոր մոդուլ: Keys-երը մոդուլի absolute file path-ն են
    3.4.Name one real situation where caching modules is useful (hint: a database connection
    or app config)
    Caching modules-ը կարող է օգտակար է Database connection-ում,քանի որ եթե ծրագիրը ամեն անգամ նոր require()
    անելիս նոր database connection ստեղծեր, դա ավելորդ ռեսուրսներ կօգտագործեր,իսկ cache-ի շնորհիվ կարող ենք նույն connection-ը կրկին օգտագործել։

4.  4.1.Paste the output. Why does b see a.done as false
    կտպի
    in b, a.done = false
    in a, b.done = true քանի որ b.doneը տեսնում է a-ն որպես false,քանի որ b-ն require է անում a,իսկ քանի որ a-ն դեռ
    չի ավարտվել վերցնում է ընթացիկ exports object-ը,որը falsе է:
    4.2. Why is there no infinite loop, even though a requires b and b requires a ?
    Քանի որ Node.js-ը մոդուլը պահում է cache-ում դեռ մինչև նրա կոդի կատարումը:Երբ որ b.js-ը կրկին require է անում a.jsը, այն քեշից վերադարձնում է դրա ընթացիկ exports-ը:

5.  5.1. 1. When you write require('./math') without an extension, in what order does
    Node.js try files? Include what it does for a folder.
    node.jsը extension չնշելու դեպքում հերթով ստուգում է .js հետո .json .node ֆայլերը: Իսկ եթե նշված path-ը directory է,սկզբում կստուգի package.json-ի main-ը,իսկ այն չգտնելու դեպքում էլի .js, .json, .node ֆայլերը:
    5.2.What is module.paths , and when is it used?
    module.paths-ը directory-ների զանգված է,որտեղ Node.js-ը փնտրում է մոդուլներ require() կանչելիս: Այն հիմնականում օգտագործվում է node_modules directory-ում արտաքին package-ներ գտնելու համար:
    5.3.How is require('fs') different from require('./fs')
    սովորական fs-ը դա node.js-ի built-in module է,և դա կարդալով node.js-ը հասկանում է ,որ աշխատում է built-in module-ի հետ,իսկ ./fs-ից հասկանում է որ փնտրի ընթացիկ directory-ի ներսում,ու fs-ին դիտարկում է որպես ֆայլ կամ directory:
