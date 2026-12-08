const NodeCache = require('node-cache');

// 60 second TTL for everything stored here
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

module.exports = cache;
