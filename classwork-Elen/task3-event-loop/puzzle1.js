console.log("1");
setTimeout(() => {
  console.log("2");
  Promise.resolve().then(() => console.log("3"));
}, 0);
Promise.resolve().then(() => {
  console.log("4");
  setTimeout(() => console.log("5"), 0);
});
console.log("6");

/*
Սկզբում կտպի 1,6 քանի որ սկզբում կատարվում է սինխրոն կոդը:Հետո setTimeout-ը կուղարկի macrotask,2րդ promise-ը կուղարկի 
microtask ,call stackը կտեսնի, որ microtask-ը զբաղված է,կբերի call stack ու կկատարի,իսկ setTimeout-ը կուղարկի macrotask,հետո կանի macrotask-ի  1-ին 
setTimeout-ը,հետո setTimeout-ի promise-ը կուղարկի microtask, ու call stack կգնա ու կտպվի,հետո երկրորդ setTimeout-ը
կկատարվի ու վերջ:
*/
