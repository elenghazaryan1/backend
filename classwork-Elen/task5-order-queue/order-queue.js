const EventEmitter = require("node:events");

class OrderQueue extends EventEmitter {
  #orders;
  constructor() {
    super();
    this.#orders = [];
  }

  add(order) {
    this.#orders.push(order);

    this.emit("added", order, this.#orders.length);
  }

  async processAll() {
    while (this.#orders.length > 0) {
      let firstOrder = this.#orders.shift();

      await new Promise((r) => setTimeout(r, 300));

      if (firstOrder.amount <= 0) {
        this.emit(
          "error",
          new Error(`Order #${firstOrder.id}: amount must be positive`),
        );
        continue;
      }

      this.emit("processed", firstOrder);
    }

    this.emit("empty");
  }
}

module.exports = OrderQueue;
