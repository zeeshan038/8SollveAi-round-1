#!/usr/bin/env node
/*
  CLI: Create a tenant (and optional Admin user)
  Usage examples:
    node scripts/create-tenant.js --name "Acme"
    node scripts/create-tenant.js --name "Acme" --email admin@acme.com --password StrongPass123! --fullName "Acme Admin"

  Notes:
  - Requires .env configured for DB connection
  - Uses existing Sequelize models: Tenant, User
*/

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB } = require('../config/db');
const Tenant = require('../models/tenants');
const User = require('../models/user');

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith('--')) continue;
    const key = k.replace(/^--/, '');
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      args[key] = next;
      i++;
    } else {
      args[key] = true;
    }
  }
  return args;
}

(async function main() {
  const args = parseArgs(process.argv);
  const name = args.name || args.tenant || args.t;
  const email = args.email;
  const password = args.password;
  const fullName = args.fullName || args.nameFull || args.nf || 'Admin User';

  if (!name) {
    console.error('Error: --name <tenantName> is required');
    process.exit(1);
  }

  try {
    await connectDB();

    // Create or fetch tenant
    let tenant = await Tenant.findOne({ where: { name } });
    if (!tenant) {
      tenant = await Tenant.create({ name });
      console.log(`Created tenant: ${name} (id=${tenant.id})`);
    } else {
      console.log(`Tenant already exists: ${name} (id=${tenant.id})`);
    }

    // Optionally create Admin user in that tenant
    if (email && password) {
      let user = await User.findOne({ where: { email, tenantId: tenant.id } });
      if (user) {
        console.log(`User already exists in tenant '${name}': ${email}`);
      } else {
        const hashed = await bcrypt.hash(password, 10);
        user = await User.create({
          fullName,
          email,
          password: hashed,
          role: 'Admin',
          tenantId: tenant.id,
        });
        console.log(`Created Admin user for tenant '${name}': ${email}`);
      }
    } else {
      console.log('No admin user created (provide --email and --password to create one).');
    }

    console.log('Done.');
    process.exit(0);
  } catch (err) {
    console.error('Create tenant script error:', err.message);
    process.exit(1);
  }
})();
