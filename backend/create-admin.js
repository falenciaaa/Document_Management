require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: String(process.env.DB_PASSWORD || 'password'),
  database: process.env.DB_NAME || 'dms_db',
  port: parseInt(process.env.DB_PORT || '5432', 10),
});

async function createAdminUser() {
  try {
    console.log('Creating admin user...\n');

    const adminPassword = 'password';
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    const checkResult = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      ['admin@dms.com']
    );

    if (checkResult.rows.length > 0) {
      console.log('Admin user already exists. Updating password...');
      await pool.query(
        'UPDATE users SET password = $1 WHERE email = $2',
        [hashedPassword, 'admin@dms.com']
      );
      console.log('Admin password updated');
    } else {
      await pool.query(
        'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4)',
        ['admin@dms.com', hashedPassword, 'Admin', 'ADMIN']
      );
      console.log('Admin user created');
    }

    console.log('\n=================================');
    console.log('Admin Account Credentials:');
    console.log('=================================');
    console.log('Email: admin@dms.com');
    console.log('Password: password');
    console.log('Role: ADMIN');
    console.log('=================================\n');

    const allUsers = await pool.query('SELECT id, email, name, role FROM users ORDER BY id');
    console.log('All users in database:');
    console.table(allUsers.rows);

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error.message);
    process.exit(1);
  }
}

createAdminUser();
