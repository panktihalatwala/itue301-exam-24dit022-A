// Run once:  npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    if ((await Hub.countDocuments()) === 0) {
      await Hub.insertMany([
        { name: 'Vadodara Central Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
        { name: 'Ahmedabad Main Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
        { name: 'Anand Sorting Hub', city: 'Anand', pincode: '388001', isOperational: true },
        { name: 'Surat Hub (closed for repair)', city: 'Surat', pincode: '395003', isOperational: false },
      ]);
      console.log('Seeded 4 hubs (Surat is not operational)');
    } else {
      console.log('Hubs already exist, skipping');
    }

    // Agent account created directly in the DB with role "agent"
    const agentEmail = 'agent@swiftparcel.com';
    if (!(await Customer.findOne({ email: agentEmail }))) {
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: agentEmail,
        phone: '9999999999',
        password: await bcrypt.hash('Agent@123', 10),
        role: 'agent',
      });
      console.log(`Created agent account: ${agentEmail} / Agent@123`);
    } else {
      console.log('Agent account already exists, skipping');
    }
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
