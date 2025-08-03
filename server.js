const cds = require('@sap/cds');

// Set default port to 4004
process.env.PORT = process.env.PORT || '4004';

module.exports = cds.server;
