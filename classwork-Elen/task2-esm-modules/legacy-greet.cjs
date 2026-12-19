const logger = require("./utils");
module.exports = function greet(name) {
  return `Hello ${name}! (from a CommonJS)`;
};
