const logger = require("./utils/logger");

module.exports = function printReports(scores) {
  logger.log(`Report for ${scores.length} scores`);
};
