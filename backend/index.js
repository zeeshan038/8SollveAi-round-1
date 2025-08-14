//NPM Packages
const express = require('express');
const { init: initSocket } = require('./utils/socket');
require('dotenv').config();
const { connectDB } = require('./config/db');
const bcrypt = require('bcryptjs');
const User = require('./models/user');
const Tenant = require('./models/tenants');
const api = require('./routes/index');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

connectDB()

app.use('/api', api);

async function seedSuperAdminIfNeeded() {
  try {
    const doSeed = String(process.env.SEED_SUPER_ADMIN || '').toLowerCase() === 'true';
    console.log('Seeding Super Admin:', doSeed);
    if (!doSeed) return;
    const name = process.env.ROOT_TENANT_NAME || 'root';
    console.log('Root Tenant Name:', name);
    let tenant = await Tenant.findOne({ where: { name } });
    if (!tenant) tenant = await Tenant.create({ name });

    const email = process.env.SUPER_ADMIN_EMAIL || 'superadmin@example.com';
    const password = process.env.SUPER_ADMIN_PASSWORD || 'ChangeMe123!';
    console.log('Super Admin Email:', email);
    let user = await User.findOne({ where: { email, tenantId: tenant.id } });
    if (!user) { 
      const hashed = await bcrypt.hash(password, 10);
      user = await User.create({ fullName: 'Super Admin', email, password: hashed, role: 'SuperAdmin', tenantId: tenant.id });
      console.log('Seeded Super Admin:', email, 'in tenant:', name);
    } else {
      console.log('Super Admin already exists:', email);
    } 
  } catch (e) {
    console.error('Super Admin seed error:', e.message);
  }
}

seedSuperAdminIfNeeded();
const PORT = process.env.PORT || 5000;

// Start HTTP server and initialize Socket.IO via utils/socket
const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Initialize socket layer (connection handlers live in utils/socket.js)
initSocket(server);

module.exports = app;
