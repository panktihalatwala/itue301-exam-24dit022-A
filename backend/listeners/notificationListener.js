const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulated SMS: takes 2 seconds. The API response never waits for this.
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} tracking=${trackingId} to=${email} dest=${destinationCity}`);
    await delay(2000);
    console.log(`[NOTIFY] done  ${new Date().toISOString()} tracking=${trackingId}`);
  } catch (err) {
    console.error('[NOTIFY] failed:', err.message);
  }
});
