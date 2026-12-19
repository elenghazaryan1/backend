const config = require("./config.json");
const utils = require("./utils");
const printReport = require("./report");

utils.log(`${config.appName} v${config.version} started`);

utils.log(`add(2, 3) = ${utils.add(2, 3)}`);

utils.log(`subtract(10, 4) = ${utils.subtract(10, 4)}`);

utils.log(`average([80, 90, 100]) = ${utils.average([80, 90, 100])}`);

printReport([80, 90, 100]);

const logger1 = require("./utils/logger");
const logger2 = require("./utils/logger");

console.log("Same logger object:", logger1 === logger2);
console.log("Total log calls:", logger1.getCount());

