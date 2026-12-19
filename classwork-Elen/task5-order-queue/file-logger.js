const { appendFile } = require("node:fs/promises");

function attachLogger(queue) {
  queue.on("added", (order, queueSize) => {
    appendFile(
      "orders.log",
      `${new Date().toISOString()} ADDED #${order.id} ${order.item}\n`,
    );
  });

  queue.on("processed", (order) => {
    appendFile(
      "orders.log",
      `${new Date().toISOString()} DONE #${order.id} ${order.amount} AMD\n`,
    );
  });

  queue.on("error", (error) => {
    appendFile(
      "orders.log",
      `${new Date().toISOString()} ERROR ${error.message}\n`,
    );
  });
}

module.exports = { attachLogger };
