# Health Track

**CS 532 | Team Luigi**

Health Track is a browser-based clinic management prototype that brings patient records, scheduling, pharmacy workflows, and equipment maintenance into one application. The project uses a shared interface and a Node.js/Express server with SQLite for local data storage.

## Features

- **Equipment Inventory:** Add, view, search, edit, and remove equipment records, including ownership, purchase, and warranty information.
- **Maintenance Records:** Create, review, update, and delete maintenance entries associated with equipment.
- **Electronic Patient Records:** Patient and encounter information with a print-friendly view.
- **Physician Scheduler:** Appointment scheduling with validation and daily/weekly views.
- **Pharmacy Orders:** Pharmacy order-tracking workflow.
- **Authentication:** Account registration, bcrypt password hashing, session-based login, and sign-out.
- **User Management:** Staff can access regular modules; admins can view accounts and change roles.

Lab order tracking and insurance/billing are part of the broader project scope; feature coverage depends on subsystem integration.

## Technology

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express
- **Database:** SQLite (`better-sqlite3`)
- **Authentication:** `bcryptjs`, `express-session`
- **Version Control:** Git and GitHub

## Project Structure

```text
HealthCareApp/
├── public/
│   ├── css/styles.css
│   ├── js/
│   ├── login.html
│   ├── users.html
│   ├── Inventory.html
│   ├── maintenance.html
│   └── ...
├── server.js
├── auth.js
├── healthtrack.db
├── create-user.js
├── delete-user.js
├── grant-access.js
├── package.json
└── package-lock.json
```

The `public/` folder contains browser-facing HTML, CSS, and JavaScript. Server code, password verification, and the SQLite database stay outside `public/`.

## Getting Started

Install Node.js, then open PowerShell in the project directory.

**Install dependencies:**

```powershell
npm.cmd install
```

**Configure the session secret:**

```powershell
$env:SESSION_SECRET = node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

**Create an initial account:**

```powershell
node create-user.js
```

Select `admin` when creating the administrator account. Other accounts can be registered through the login page.

**Start the application:**

```powershell
node server.js
```

Open the local address shown by the server, typically `http://localhost:3000`.

## System Architecture

1. The browser sends requests to Express using JavaScript `fetch()`.
2. Express processes requests and interacts with SQLite.
3. SQLite stores records and account information.
4. The frontend displays the returned data.
5. Authentication middleware checks sessions and enforces admin permissions.

## Authentication and User Roles

Health Track uses session-based authentication.

- **Registration:** New accounts are created as staff.
- **Login:** Passwords are verified against stored bcrypt hashes.
- **Sessions:** Express maintains authenticated sessions.
- **Staff:** Access to regular clinic modules.
- **Admin:** Regular access plus user management and role changes.
- **Sign Out:** Destroys the active session.

Email password recovery and admin password-reset controls have not been implemented.

## Algorithm Efficiency

The maintenance table uses linear traversal to display returned records.

| Algorithm | Complexity | Application |
|---|---|---|
| Role validation | O(1) | Checks the account role |
| Linear traversal | O(n) | Displays maintenance records |
| Binary search | O(log n) | Comparison only |
| Bubble sort | O(n²) | Comparison only |

SQLite's indexing and bcrypt's cryptographic operations are library functionality, not custom algorithms implemented by our team.

## Team Members

- **Meshach Williams:** Project Manager; Electronic Patient Records
- **Jason Ventura:** Test Manager; Equipment Inventory & Maintenance; server/authentication and integration support
- **Diya Vats:** Physician Scheduler
- **Maggi Savajiyani:** Pharmacy Order Tracking
- **Suber Ebrahim:** Interface design and styling
- **Yingrui Chen:** Requirements and documentation

## Project Status

Health Track is an academic software prototype developed for CS 532. It demonstrates integrated clinic workflows, database persistence, CRUD operations, authentication, and role-based access.

The application uses test data and is not intended for deployment with real patient information.
