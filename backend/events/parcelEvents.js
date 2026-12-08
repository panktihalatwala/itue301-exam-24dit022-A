const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

const parcelEvents = new ParcelEvents();

// An emitted 'error' event with no listener would crash the process, so always have one.
parcelEvents.on('error', (err) => {
  console.error('[EVENTS] error event:', err && err.message ? err.message : err);
});

// Single shared instance
module.exports = parcelEvents;
