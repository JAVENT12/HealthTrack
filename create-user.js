// Run from HealthCareApp: node create-user.js
// Create a Health Track account. Passwords are hashed before storage.
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const readline = require('node:readline/promises');
const { stdin, stdout } = require('node:process');
const path = require('node:path');
const { ensureUsersTable, ACCESS_AREAS } = require('./auth');

async function main() {
  const rl = readline.createInterface({ input: stdin, output: stdout });
  const db = new Database(path.join(__dirname, 'healthtrack.db'));

  try {
    ensureUsersTable(db);

    const username = (await rl.question('Username: ')).trim();
    const employeeNumber = (await rl.question('Employee number: ')).trim();
    const jobTitle = (await rl.question('Job title: ')).trim();
    const role = (await rl.question('Role (admin/staff): ')).trim().toLowerCase();

    // Check non-password fields before asking for a password.
    if (!username || !employeeNumber || !jobTitle || !['admin', 'staff'].includes(role)) {
      console.log('Account not created: enter a username, employee number, job title, and valid role.');
      return;
    }

    const areasText = role === 'admin' ? '' : await rl.question(
      `Allowed areas (${ACCESS_AREAS.join(', ')}), comma-separated: `
    );
    const areas = role === 'admin'
      ? ACCESS_AREAS
      : [...new Set(areasText.split(',').map(s => s.trim().toLowerCase()).filter(Boolean))];

    if (areas.length === 0 || areas.some(area => !ACCESS_AREAS.includes(area))) {
      console.log('Account not created: invalid access area(s).');
      return;
    }

    let password;
    while (true) {
      password = await rl.question('New password (12+ characters, visible while typing): ');
      if (password.length >= 12) break;
      console.log(`Password is only ${password.length} characters. Use at least 12; account has NOT been created.`);
    }

    // No INSERT happens until all values have passed validation.
    const passwordHash = await bcrypt.hash(password, 12);
    db.prepare(`
      INSERT INTO auth_users
        (username, employee_number, job_title, password_hash, role, access_areas)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(username, employeeNumber, jobTitle, passwordHash, role, JSON.stringify(areas));

    console.log(`Account created: ${username} (${role}).`);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      console.error('Account not created: username or employee number already exists.');
    } else {
      console.error('Account not created:', err.message);
    }
    process.exitCode = 1;
  } finally {
    rl.close();
    db.close();
  }
}

main().catch(err => { console.error(err.message); process.exitCode = 1; });
