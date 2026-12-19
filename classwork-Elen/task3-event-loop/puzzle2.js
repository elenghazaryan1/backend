async function task() {
  console.log("A");
  await null;
  console.log("B");
}
console.log("C");
task();
console.log("D");

/*
Սկզբում կտպի C,որպես սինխրոն կոդ,հետո կկանչի ասինխրոն ֆունկցիան,կկատարի մինչև await գրված կոդը,այսինքն կտպի A,
հետո կուղարկի await-ից սկսած ամբողջ կոդը microtask,կտպի սինխրոն կոդ D-ն, հետո microtask-ի B-ն:
*/
