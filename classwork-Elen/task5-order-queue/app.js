const { attachLogger } = require("./file-logger");
const OrderQueue = require("./order-queue");

const queue = new OrderQueue();
attachLogger(queue);

let revenue = 0;

queue.on("added", (order, queueSize) => {
  console.log(`Added #${order.id} (${order.item}). Queue size: ${queueSize}`);
});

queue.on("processed", (order) => {
  console.log(`Processed #${order.id}: ${order.amount} AMD`);
  revenue += order.amount;
});

queue.on("error", (error) => {
  console.log(`Failed: ${error.message}`);
});

queue.once("empty", () => {
  console.log(`All done. Revenue: ${revenue} AMD.`);
});

queue.add({ id: 1, item: "coffee", amount: 1200 });
queue.add({ id: 2, item: "cake", amount: 2500 });
queue.add({ id: 3, item: "broken", amount: 0 });
queue.add({ id: 4, item: "tea", amount: 900 });

console.log("Start processing...");
queue.processAll();

console.log(
  "processAll() called: this line runs before any order is processed",
);
