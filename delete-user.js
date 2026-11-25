
const Database = require("better-sqlite3");
const readline = require("node:readline/promises");
const path = require("node:path");
const fs = require("node:fs");

async function main() {
    const databasePath = path.join(__dirname, "healthtrack.db");

    if (!fs.existsSync(databasePath)) {
        console.log("Database not found. Nothing deleted.");
        return;
    }

    const db = new Database(databasePath, {
        fileMustExist: true
    });

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    try {
        const table = db.prepare(`
            SELECT name FROM sqlite_master
            WHERE type = 'table' AND name = 'auth_users'
        `).get();

        if (!table) {
            console.log("User table not found.");
            return;
        }

        const users = db.prepare(`
            SELECT username, employee_number, role
            FROM auth_users
            ORDER BY username
        `).all();

        if (users.length === 0) {
            console.log("No users found.");
            return;
        }

        console.table(users);

        const username = (
            await rl.question("Username to delete: ")
        ).trim();

        const user = db.prepare(`
            SELECT username FROM auth_users
            WHERE username = ?
        `).get(username);

        if (!user) {
            console.log("User not found. Nothing deleted.");
            return;
        }

        const confirm = (
            await rl.question(
                `Type DELETE to confirm: `
            )
        ).trim();

        if (confirm.toUpperCase() !=="DELETE") {
            console.log("Cancelled. Nothing deleted.");
            return;
        }

        const result = db.prepare(`
            DELETE FROM auth_users
            WHERE username = ?
        `).run(username);

        if (result.changes === 1) {
            console.log(`User '${username}' deleted successfully.`);
        } else {
            console.log("No user was deleted.");
        }

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        rl.close();
        db.close();
    }
}

main().catch(console.error);
