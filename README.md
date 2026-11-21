# Health Track

Health Track is a browser-based healthcare management application developed for CS 532. The project combines multiple clinic functions into one web application, including patient records, physician scheduling, pharmacy tracking, equipment inventory, and maintenance records.

The application uses a simple client-server architecture:

```text
Browser / UI
     ↓
Node.js + Express
     ↓
SQLite Database
```

## Features

Current Health Track functionality includes:

- Electronic Patient Records
- Physician scheduling
- Equipment inventory
- Equipment maintenance tracking
- Pharmacy order tracking
- Shared navigation between modules
- Basic home page
- Login interface shell
- Printable patient and scheduling reports
- SQLite persistent data storage

Additional functionality such as authentication, user roles, Lab Order Tracking, and Insurance Billing is still being completed.

## Technology Stack

- HTML
- CSS
- JavaScript
- Node.js
- Express
- SQLite
- Git / GitHub

## Project Structure

```text
HealthCareApp/
│
├── DesignDoc Non-code/
│
├── public/
│   ├── css/
│   │   └── styles.css
│   │
│   ├── js/
│   │   ├── common.js
│   │   ├── index.js
│   │   ├── inventory.js
│   │   ├── maintenance.js
│   │   └── pharmacy.js
│   │
│   ├── home.html
│   ├── index.html
│   ├── Inventory.html
│   ├── login.html
│   ├── maintenance.html
│   ├── patient-records.html
│   ├── pharmacy.html
│   └── physician-scheduler.html
│
├── healthtrack.db
├── package.json
├── package-lock.json
└── server.js
```

## How the Application Works

The front end consists of HTML, CSS, and client-side JavaScript.

The JavaScript handles actions such as:

- Form submissions
- Button clicks
- Input validation
- API requests
- Search and filtering
- Updating tables and page content

The browser communicates with the Express server through API routes.

Example:

```text
maintenance.html
      ↓
maintenance.js
      ↓
GET /api/maintenance
      ↓
server.js
      ↓
SQLite query
      ↓
healthtrack.db
      ↓
JSON response
      ↓
Maintenance table updates
```

The browser does not communicate directly with SQLite. Client-side JavaScript sends HTTP requests to the Express server, and `server.js` performs the database operations.

## CRUD Operations

Health Track uses standard CRUD operations.

| CRUD Operation | HTTP Method | Purpose |
|---|---|---|
| Create | POST | Add a new record |
| Read | GET | Retrieve records |
| Update | PUT | Modify an existing record |
| Delete | DELETE | Remove a record |

Example Maintenance API routes:

```text
GET    /api/maintenance
POST   /api/maintenance
PUT    /api/maintenance/:id
DELETE /api/maintenance/:id
```

## Equipment Inventory and Maintenance

The Equipment Inventory and Maintenance subsystem supports:

- Adding equipment
- Viewing equipment
- Editing equipment
- Deleting equipment
- Searching equipment
- Owned and leased equipment information
- Creating maintenance records
- Updating maintenance status
- Recording maintenance resolutions
- Viewing maintenance history

Example maintenance flow:

```text
User submits maintenance form
        ↓
maintenance.js
        ↓
POST /api/maintenance
        ↓
Express route in server.js
        ↓
SQL INSERT
        ↓
SQLite
        ↓
healthtrack.db
        ↓
Response returned to browser
```

## Electronic Patient Record

The Electronic Patient Record subsystem includes patient demographic and medical information such as:

- Patient information
- Current medications
- Scheduled appointments
- Medical encounters
- Practitioner information
- Patient complaints
- Vital signs
- Notes
- Diagnosis
- Treatment plans
- Lab orders
- Pharmacy orders
- Specialist referrals
- Follow-up recommendations

Patient records can also be formatted for printing.

## Physician Scheduler

The Physician Scheduler supports:

- Physician work schedules
- Patient appointment creation
- Existing patient selection from the EPR
- 30-minute appointment slots
- Scheduling within a two-month window
- Appointment validation
- Daily schedule views
- Weekly schedule views
- Printable schedule reports

The Scheduler integrates with the Electronic Patient Record so patient information can be reused instead of entered again.

## Pharmacy Order Tracking

The Pharmacy subsystem supports prescription and medication management, including:

- Prescription records
- Medication information
- Prescription lookup
- Medication lookup
- Pharmacy reporting

## Database

Health Track currently uses SQLite.

The application database is stored in:

```text
healthtrack.db
```

Major logical entities include:

```text
Patient
Physician
Appointment
Medical Encounter
Prescription
Medication
Equipment
Maintenance Record
```

Related records are connected using IDs such as patient IDs, physician IDs, and equipment IDs.

## Running the Project

### Requirements

Install Node.js before running the application.

Node.js 24 LTS was used during development.

### Install Dependencies

From the project directory:

```bash
npm install
```

### Start the Server

```bash
node server.js
```

The terminal should display the local server address configured in `server.js`.

Open that address in a web browser to access Health Track.

## Git Workflow

Before making changes:

```bash
git status
git pull --rebase origin main
git status
```

After making changes:

```bash
git add .
git commit -m "Describe your changes"
git pull --rebase origin main
git push origin main
```

## Team Luigi

Health Track was developed by Team Luigi for CS 532.

### Team Members

- Jason Ventura
  - Test Manager
  - Equipment Inventory and Maintenance
  - Express / SQLite application setup
  - Shared navigation and integration support

- Meshach Williams
  - Project Manager
  - Electronic Patient Record

- Suber Ebrahim
  - UI / Design

- Yingrui Chen
  - Requirements analysis
  - Use cases
  - Requirements tracking

- Diya Vats
  - Physician Scheduler

- Maggi Savajiyani
  - Pharmacy Order Tracking

