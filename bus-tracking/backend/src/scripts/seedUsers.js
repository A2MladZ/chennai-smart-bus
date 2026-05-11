require('dotenv').config();

const bcrypt = require('bcryptjs');
const { query } = require('../db');

async function upsertUser({ name, email, phone, password, role }) {
  const existing = await query('SELECT id, role FROM users WHERE email=:email LIMIT 1', { email });
  const password_hash = await bcrypt.hash(password, 10);

  if (!existing.length) {
    const res = await query(
      'INSERT INTO users (name,email,phone,password_hash,role) VALUES (:name,:email,:phone,:password_hash,:role)',
      { name, email, phone: phone || null, password_hash, role }
    );
    return res.insertId;
  }

  const id = existing[0].id;
  await query(
    'UPDATE users SET name=:name, phone=:phone, password_hash=:password_hash, role=:role WHERE id=:id',
    { id, name, phone: phone || null, password_hash, role }
  );
  return id;
}

async function main() {
  const adminId = await upsertUser({
    name: 'Chennai Smart Bus Admin',
    email: 'admin@csb.local',
    phone: '9999999999',
    password: 'Admin@123',
    role: 'admin'
  });
  await query('INSERT IGNORE INTO admins (user_id, display_title) VALUES (:user_id,:display_title)', {
    user_id: adminId,
    display_title: 'Operations'
  });

  await upsertUser({
    name: 'Demo Commuter',
    email: 'user@csb.local',
    phone: '9000000000',
    password: 'User@123',
    role: 'user'
  });

  // eslint-disable-next-line no-console
  console.log('Seeded demo users: admin@csb.local / Admin@123, user@csb.local / User@123');
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});

