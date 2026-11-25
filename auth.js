
const bcrypt = require("bcryptjs");
const session = require("express-session");

const ACCESS_AREAS = [
    "epr",
    "scheduler",
    "lab",
    "pharmacy",
    "billing",
    "equipment"
];

function ensureUsersTable(db) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS auth_users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE COLLATE NOCASE,
            employee_number TEXT NOT NULL UNIQUE,
            job_title TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK (role IN ('admin', 'staff')),
            access_areas TEXT NOT NULL DEFAULT '[]'
        )
    `);
}

function setupAuth(app, db) {
    ensureUsersTable(db);

    if (
        !process.env.SESSION_SECRET ||
        process.env.SESSION_SECRET.length < 32
    ) {
        throw new Error(
            "SESSION_SECRET must have at least 32 characters."
        );
    }

    app.use(session({
        name: "healthtrack.sid",
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            maxAge: 8 * 60 * 60 * 1000
        }
    }));

    // Always check the current role in SQLite.
    function currentUser(req) {
        if (!req.session.user?.userId) return null;

        const account = db.prepare(`
            SELECT user_id, username, employee_number,
                   job_title, role
            FROM auth_users
            WHERE user_id = ?
        `).get(req.session.user.userId);

        if (!account) return null;

        return {
            userId: account.user_id,
            username: account.username,
            employeeNumber: account.employee_number,
            jobTitle: account.job_title,
            role: account.role,
            accessAreas: [...ACCESS_AREAS]
        };
    }

    // Only admin accounts can manage users.
    function requireAdmin(req, res, next) {
        const user = currentUser(req);

        if (!user) {
            return res.status(401).json({
                error: "Please log in."
            });
        }

        if (user.role !== "admin") {
            return res.status(403).json({
                error: "Admin access required."
            });
        }

        next();
    }

    // Create Account: always creates a staff user.
    app.post("/api/auth/register", async (req, res) => {
        try {
            const username = String(
                req.body?.username || ""
            ).trim();

            const employeeNumber = String(
                req.body?.employeeNumber || ""
            ).trim();

            const jobTitle = String(
                req.body?.jobTitle || ""
            ).trim();

            const password = String(
                req.body?.password || ""
            );

            if (
                username.length < 3 ||
                username.length > 80 ||
                !/^[A-Za-z0-9_.-]+$/.test(username) ||
                !employeeNumber ||
                employeeNumber.length > 40 ||
                !jobTitle ||
                jobTitle.length > 80 ||
                password.length < 12 ||
                password.length > 256
            ) {
                return res.status(400).json({
                    error: "Enter valid account details and a password of at least 12 characters."
                });
            }

            const hash = await bcrypt.hash(password, 12);

            db.prepare(`
                INSERT INTO auth_users
                (
                    username,
                    employee_number,
                    job_title,
                    password_hash,
                    role,
                    access_areas
                )
                VALUES (?, ?, ?, ?, 'staff', ?)
            `).run(
                username,
                employeeNumber,
                jobTitle,
                hash,
                JSON.stringify(ACCESS_AREAS)
            );

            res.status(201).json({
                message: "Account created. You can now log in."
            });

        } catch (error) {
            if (error.code?.startsWith("SQLITE_CONSTRAINT")) {
                return res.status(409).json({
                    error: "Username or employee number already exists."
                });
            }

            console.error("Registration error:", error);

            res.status(500).json({
                error: "Unable to create account."
            });
        }
    });

    // Login: validate username and password hash.
    app.post("/api/auth/login", async (req, res) => {
        try {
            const username = String(
                req.body?.username || ""
            ).trim();

            const password = String(
                req.body?.password || ""
            );

            if (
                !username ||
                !password ||
                username.length > 80 ||
                password.length > 256
            ) {
                return res.status(400).json({
                    error: "Enter a valid username and password."
                });
            }

            const account = db.prepare(`
                SELECT * FROM auth_users
                WHERE username = ?
            `).get(username);

            if (
                !account ||
                !(await bcrypt.compare(
                    password,
                    account.password_hash
                ))
            ) {
                return res.status(401).json({
                    error: "Incorrect username or password."
                });
            }

            req.session.regenerate(error => {
                if (error) {
                    return res.status(500).json({
                        error: "Unable to start session."
                    });
                }

                req.session.user = {
                    userId: account.user_id
                };

                req.session.save(saveError => {
                    if (saveError) {
                        return res.status(500).json({
                            error: "Unable to save session."
                        });
                    }

                    res.json({
                        message: "Login successful.",
                        user: currentUser(req)
                    });
                });
            });

        } catch (error) {
            console.error("Login error:", error);

            res.status(500).json({
                error: "Server error during login."
            });
        }
    });

    // Return the currently logged-in user.
    app.get("/api/auth/me", (req, res) => {
        const user = currentUser(req);

        if (!user) {
            return res.status(401).json({
                error: "Not logged in."
            });
        }

        res.json({ user });
    });

    // Sign Out: destroy the session.
    app.post("/api/auth/logout", (req, res) => {
        req.session.destroy(error => {
            if (error) {
                return res.status(500).json({
                    error: "Logout failed."
                });
            }

            res.clearCookie("healthtrack.sid");

            res.json({
                message: "Logged out."
            });
        });
    });

    // ADMIN ONLY: list users (never return passwords).
    app.get("/api/auth/users", requireAdmin, (req, res) => {
        try {
            const users = db.prepare(`
                SELECT
                    user_id,
                    username,
                    employee_number,
                    job_title,
                    role
                FROM auth_users
                ORDER BY username
            `).all();

            res.json(users);

        } catch (error) {
            console.error("User list error:", error);

            res.status(500).json({
                error: "Unable to load users."
            });
        }
    });

    // ADMIN ONLY: change another user's role.
    app.patch(
        "/api/auth/users/:id/role",
        requireAdmin,
        (req, res) => {
            try {
                const id = Number(req.params.id);
                const role = req.body?.role;

                if (
                    !Number.isSafeInteger(id) ||
                    id < 1 ||
                    !["staff", "admin"].includes(role)
                ) {
                    return res.status(400).json({
                        error: "Invalid account or role."
                    });
                }

                if (id === req.session.user.userId) {
                    return res.status(400).json({
                        error: "You cannot change your own role."
                    });
                }

                const result = db.prepare(`
                    UPDATE auth_users
                    SET role = ?
                    WHERE user_id = ?
                `).run(role, id);

                if (!result.changes) {
                    return res.status(404).json({
                        error: "User not found."
                    });
                }

                res.json({
                    message: "User role updated."
                });

            } catch (error) {
                console.error("Role update error:", error);

                res.status(500).json({
                    error: "Unable to update role."
                });
            }
        }
    );

    // Protect the application.
    // This must run before express.static() and other API routes.
    app.use((req, res, next) => {
        const route = req.path.toLowerCase();

        const isApi = route.startsWith("/api/");
        const isPage =
            route === "/" ||
            route.endsWith(".html");

        if (!isApi && !isPage) {
            return next();
        }

        // Login screen and account creation remain public.
        if (route === "/login.html") {
            return next();
        }

        const user = currentUser(req);

        if (!user) {
            return isApi
                ? res.status(401).json({
                    error: "Please log in."
                })
                : res.redirect("/login.html");
        }

        // Staff and admin can access all regular modules.
        // Only admin can open User Management.
        if (
            route === "/users.html" &&
            user.role !== "admin"
        ) {
            return res.status(403).send(
                "Access denied. Admin only."
            );
        }

        next();
    });
}

module.exports = {
    setupAuth,
    ensureUsersTable,
    ACCESS_AREAS
};
