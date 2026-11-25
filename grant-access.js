
const Database = require("better-sqlite3");
const readline = require("node:readline/promises");
const path = require("node:path");

const db = new Database(
    path.join(__dirname, "healthtrack.db"),
    { fileMustExist: true }
);

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const validAreas = [
    "epr",
    "scheduler",
    "pharmacy",
    "equipment",
    "lab",
    "billing"
];

async function main() {
    try {
        console.table(db.prepare(`
            SELECT username, role, access_areas
            FROM auth_users
        `).all());

        const username = (
            await rl.question("Username: ")
        ).trim();

        const user = db.prepare(`
            SELECT * FROM auth_users
            WHERE username = ?
        `).get(username);

        if (!user) {
            console.log("User not found.");
            return;
        }

        if (user.role === "admin") {
            console.log("Admin already has full access.");
            return;
        }

        console.log("Available areas:", validAreas.join(", "));

        const input = await rl.question(
            "Additional permissions (comma-separated): "
        );

        const additional = input
            .split(",")
            .map(x => x.trim().toLowerCase())
            .filter(Boolean);

        if (
            additional.length === 0 ||
            additional.some(x => !validAreas.includes(x))
        ) {
            console.log("Invalid permissions. Nothing changed.");
            return;
        }

        const existing = JSON.parse(user.access_areas || "[]");

        const updated = [...new Set([
            "pharmacy",
            "scheduler",
            ...existing,
            ...additional
        ])];

        db.prepare(`
            UPDATE auth_users
            SET access_areas = ?
            WHERE user_id = ?
        `).run(JSON.stringify(updated), user.user_id);

        console.log(
            `Updated ${username}: ${updated.join(", ")}`
        );

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        rl.close();
        db.close();
    }
}

main();
