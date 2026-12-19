const start = Date.now();
const time = () => `${Date.now() - start} ms`;
const interval = setInterval(() => console.log("tick at", time()), 200);
setTimeout(() => {
  console.log("heavy work starts at", time());
  const end = Date.now() + 2000;
  while (Date.now() < end) {} // blocks the main thread for 2 s
  console.log("heavy work ends at", time());
}, 500);
setTimeout(() => clearInterval(interval), 3500);

/*
Մինչև 500մվ կոդը նորմալ կատարվում է,2 անգամ setInterval է կատարվում: Հետո 500մվ-ից մինչև 2500մվ main thread-ը
բլոկավորվում է, ու tick-երը չեն կատարվում: 2500մվ-ից հետո վերականգնվում է tick-երը ու մինչև 3500մվ կատարվում է:
HTTP սերվերի դեպքում կանգ կառներ սերվերը ու նոր հարցումներ չէր ընդունի,եղած հարցումները ավելի դանդաղ կուշանային,
օգտատերերը կսպասեին ավելի երկար,ու ծանր աշխատանքից հետո կրկին կվերականգնվեր սերվերը: 
*/