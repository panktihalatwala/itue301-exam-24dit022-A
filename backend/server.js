require('dotenv').config();
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const Customer = require('./models/Customer');
const Hub = require('./models/Hub');
const Parcel = require('./models/Parcel');

// Register the listener ONCE at start-up
require('./listeners/notificationListener');

const app = express();
app.set('etag', false); // keeps X-Cache testing in Postman/browser simple

app.use(requestLogger);
app.use(cors());
app.use(express.json());

app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/hubs', require('./routes/hubs'));
app.use('/api/v1/parcels', require('./routes/parcels'));

app.use(notFound);
app.use(errorHandler); // must be last

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set. Copy .env.example to .env.');
    await connectDB();
    // Make sure unique indexes exist before accepting traffic
    await Promise.all([Customer.init(), Hub.init(), Parcel.init()]);
    app.listen(PORT, () => console.log(`[SERVER] SwiftParcel API running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  }
})();
