const { setupAuth } = require("./auth");
const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");
const { setup } = require('./auth');

const app = express();

const db = new Database(
    path.join(__dirname, "healthtrack.db")
);

db.pragma("foreign_keys = ON");


// ========================================
// MIDDLEWARE
// ========================================

app.use(express.json());

setupAuth(app,db);

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);


// ========================================
// PAGE ROUTES
// ========================================

app.get("/", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "public",
            "index.html"
        )
    );

});


app.get("/inventory", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "public",
            "inventory.html"
        )
    );

});


app.get("/maintenance", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "public",
            "maintenance.html"
        )
    );

});


// ========================================
// CREATE TABLES
// ========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS equipment (

        equipment_id TEXT PRIMARY KEY,

        equipment_type TEXT NOT NULL,

        description TEXT NOT NULL,

        department TEXT NOT NULL,

        ownership TEXT NOT NULL,

        purchase_date TEXT,

        warranty_info TEXT,

        lease_start TEXT,

        lease_end TEXT,

        lease_company TEXT
    );


    CREATE TABLE IF NOT EXISTS maintenance (

        maintenance_id
            INTEGER PRIMARY KEY AUTOINCREMENT,

        equipment_id TEXT NOT NULL,

        problem_type TEXT NOT NULL,

        problem_description TEXT NOT NULL,

        problem_status TEXT NOT NULL,

        resolution TEXT,

        FOREIGN KEY (equipment_id)
            REFERENCES equipment(equipment_id)
    );


    CREATE TABLE IF NOT EXISTS patients (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        name TEXT NOT NULL,

        phone TEXT NOT NULL,

        address TEXT NOT NULL,

        dob TEXT NOT NULL,

        gender TEXT NOT NULL,

        insurance TEXT,

        primary_doctor TEXT NOT NULL
    );


    CREATE TABLE IF NOT EXISTS encounters (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        patient_id INTEGER NOT NULL,

        vitals TEXT,

        complaints TEXT,

        doctor_notes TEXT,

        diagnosis TEXT,

        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (patient_id)
            REFERENCES patients(id)
            ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS medications (

        medication_id TEXT PRIMARY KEY,

        name TEXT NOT NULL,

        description TEXT NOT NULL,

        recommended_dosage TEXT NOT NULL,

        recommended_frequency TEXT NOT NULL,

        side_effects TEXT,

        drug_interactions TEXT
    );


    CREATE TABLE IF NOT EXISTS prescriptions (

        prescription_id TEXT PRIMARY KEY,

        patient_name TEXT NOT NULL,

        physician_name TEXT NOT NULL,

        medication_id TEXT NOT NULL,

        dosage TEXT NOT NULL,

        frequency TEXT NOT NULL,

        date_filled TEXT NOT NULL,

        pharmacist TEXT NOT NULL,

        FOREIGN KEY (medication_id)
            REFERENCES medications(medication_id)
    );
`);


// ========================================
// PATIENTS
// ========================================

app.get("/api/patients", (req, res) => {

    const patients =
        db.prepare(`
            SELECT
                id,
                name,
                phone,
                address,
                dob,
                gender,
                insurance,
                primary_doctor AS primaryDoctor
            FROM patients
            ORDER BY id DESC
        `).all();


    res.json(patients);

});


app.post("/api/patients", (req, res) => {

    const {
        name,
        phone,
        address,
        dob,
        gender,
        insurance,
        primaryDoctor
    } = req.body;


    if (
        !name ||
        !phone ||
        !address ||
        !dob ||
        !gender ||
        !primaryDoctor
    ) {

        return res.status(400).json({
            error:
                "Required patient information is missing."
        });

    }


    const result =
        db.prepare(`
            INSERT INTO patients (
                name,
                phone,
                address,
                dob,
                gender,
                insurance,
                primary_doctor
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
            name,
            phone,
            address,
            dob,
            gender,
            insurance || null,
            primaryDoctor
        );


    res.status(201).json({
        id: result.lastInsertRowid,
        message: "Patient added successfully."
    });

});


app.get("/api/patients/:id/encounters", (req, res) => {

    const encounters =
        db.prepare(`
            SELECT
                id,
                patient_id AS patientId,
                vitals,
                complaints,
                doctor_notes AS doctorNotes,
                diagnosis,
                created_at AS date
            FROM encounters
            WHERE patient_id = ?
            ORDER BY created_at DESC, id DESC
        `).all(
            req.params.id
        );


    res.json(encounters);

});


app.post("/api/encounters", (req, res) => {

    const {
        patientId,
        vitals,
        complaints,
        doctorNotes,
        diagnosis
    } = req.body;


    if (!patientId) {

        return res.status(400).json({
            error:
                "Patient ID is required."
        });

    }


    const patient =
        db.prepare(`
            SELECT id
            FROM patients
            WHERE id = ?
        `).get(
            patientId
        );


    if (!patient) {

        return res.status(404).json({
            error:
                "Patient not found."
        });

    }


    const result =
        db.prepare(`
            INSERT INTO encounters (
                patient_id,
                vitals,
                complaints,
                doctor_notes,
                diagnosis
            )
            VALUES (?, ?, ?, ?, ?)
        `).run(
            patientId,
            vitals || null,
            complaints || null,
            doctorNotes || null,
            diagnosis || null
        );


    res.status(201).json({
        id: result.lastInsertRowid,
        message: "Encounter added successfully."
    });

});


// ========================================
// GET / SEARCH EQUIPMENT
// ========================================

app.get("/api/equipment", (req, res) => {

    const search =
        req.query.search || "";


    const equipment =
        db.prepare(`
            SELECT *
            FROM equipment

            WHERE equipment_id LIKE ?
               OR equipment_type LIKE ?
               OR description LIKE ?
               OR department LIKE ?

            ORDER BY equipment_id
        `).all(
            `%${search}%`,
            `%${search}%`,
            `%${search}%`,
            `%${search}%`
        );


    res.json(equipment);

});


// ========================================
// ADD EQUIPMENT
// ========================================

app.post("/api/equipment", (req, res) => {

    const {
        equipment_id,
        equipment_type,
        description,
        department,
        ownership,
        purchase_date,
        warranty_info,
        lease_start,
        lease_end,
        lease_company
    } = req.body;


    if (
        !equipment_id ||
        !equipment_type ||
        !description ||
        !department ||
        !ownership
    ) {

        return res.status(400).json({
            error:
                "Required equipment information is missing."
        });

    }


    if (
        ownership === "Owned" &&
        (
            !purchase_date ||
            !warranty_info
        )
    ) {

        return res.status(400).json({
            error:
                "Owned equipment requires a purchase date and warranty information."
        });

    }


    if (
        ownership === "Leased" &&
        (
            !lease_start ||
            !lease_end ||
            !lease_company
        )
    ) {

        return res.status(400).json({
            error:
                "Leased equipment requires lease dates and leasing company."
        });

    }


    try {

        const insert =
            db.prepare(`
                INSERT INTO equipment (

                    equipment_id,
                    equipment_type,
                    description,
                    department,
                    ownership,

                    purchase_date,
                    warranty_info,

                    lease_start,
                    lease_end,
                    lease_company

                )

                VALUES (
                    ?, ?, ?, ?, ?,
                    ?, ?,
                    ?, ?, ?
                )
            `);


        insert.run(

            equipment_id,

            equipment_type,

            description,

            department,

            ownership,


            ownership === "Owned"
                ? purchase_date
                : null,


            ownership === "Owned"
                ? warranty_info
                : null,


            ownership === "Leased"
                ? lease_start
                : null,


            ownership === "Leased"
                ? lease_end
                : null,


            ownership === "Leased"
                ? lease_company
                : null

        );


        res.status(201).json({
            message:
                "Equipment added successfully."
        });


    } catch (error) {

        console.error(error);

        res.status(400).json({
            error:
                "Equipment ID already exists."
        });

    }

});


// ========================================
// UPDATE EQUIPMENT
// ========================================

app.put("/api/equipment/:id", (req, res) => {

    const {
        equipment_type,
        description,
        department,
        ownership,
        purchase_date,
        warranty_info,
        lease_start,
        lease_end,
        lease_company
    } = req.body;


    if (
        !equipment_type ||
        !description ||
        !department ||
        !ownership
    ) {

        return res.status(400).json({
            error:
                "Type, description, department, and ownership are required."
        });

    }


    if (
        ownership === "Owned" &&
        (
            !purchase_date ||
            !warranty_info
        )
    ) {

        return res.status(400).json({
            error:
                "Owned equipment requires purchase date and warranty information."
        });

    }


    if (
        ownership === "Leased" &&
        (
            !lease_start ||
            !lease_end ||
            !lease_company
        )
    ) {

        return res.status(400).json({
            error:
                "Leased equipment requires lease dates and leasing company."
        });

    }


    const result =
        db.prepare(`
            UPDATE equipment

            SET
                equipment_type = ?,
                description = ?,
                department = ?,
                ownership = ?,

                purchase_date = ?,
                warranty_info = ?,

                lease_start = ?,
                lease_end = ?,
                lease_company = ?

            WHERE equipment_id = ?
        `).run(

            equipment_type,

            description,

            department,

            ownership,


            ownership === "Owned"
                ? purchase_date
                : null,


            ownership === "Owned"
                ? warranty_info
                : null,


            ownership === "Leased"
                ? lease_start
                : null,


            ownership === "Leased"
                ? lease_end
                : null,


            ownership === "Leased"
                ? lease_company
                : null,


            req.params.id

        );


    if (result.changes === 0) {

        return res.status(404).json({
            error:
                "Equipment not found."
        });

    }


    res.json({
        message:
            "Equipment updated successfully."
    });

});


// ========================================
// DELETE EQUIPMENT
// ========================================

app.delete("/api/equipment/:id", (req, res) => {

    const deleteEquipment =
        db.transaction(
            (equipmentId) => {

                db.prepare(`
                    DELETE FROM maintenance

                    WHERE equipment_id = ?
                `).run(equipmentId);


                return db.prepare(`
                    DELETE FROM equipment

                    WHERE equipment_id = ?
                `).run(equipmentId);

            }
        );


    const result =
        deleteEquipment(
            req.params.id
        );


    if (result.changes === 0) {

        return res.status(404).json({
            error:
                "Equipment not found."
        });

    }


    res.json({
        message:
            "Equipment deleted."
    });

});


// ========================================
// GET / SEARCH MAINTENANCE
// ========================================

app.get("/api/maintenance", (req, res) => {

    const search =
        req.query.search || "";

    const status =
        req.query.status || "";


    let sql = `
        SELECT *
        FROM maintenance

        WHERE (

            equipment_id LIKE ?

            OR problem_type LIKE ?

            OR problem_description LIKE ?
        )
    `;


    const params = [

        `%${search}%`,

        `%${search}%`,

        `%${search}%`

    ];


    if (status) {

        sql += `
            AND problem_status = ?
        `;

        params.push(status);

    }


    sql += `
        ORDER BY maintenance_id DESC
    `;


    const records =
        db.prepare(sql).all(
            ...params
        );


    res.json(records);

});


// ========================================
// ADD MAINTENANCE RECORD
// ========================================

app.post("/api/maintenance", (req, res) => {

    const {
        equipment_id,
        problem_type,
        problem_description,
        problem_status,
        resolution
    } = req.body;


    if (
        !equipment_id ||
        !problem_type ||
        !problem_description ||
        !problem_status
    ) {

        return res.status(400).json({
            error:
                "Required maintenance information is missing."
        });

    }


    const equipment =
        db.prepare(`
            SELECT equipment_id

            FROM equipment

            WHERE equipment_id = ?
        `).get(
            equipment_id
        );


    if (!equipment) {

        return res.status(400).json({
            error:
                "Equipment ID does not exist."
        });

    }


    if (
        problem_status ===
            "Resolved" &&
        !resolution
    ) {

        return res.status(400).json({
            error:
                "Resolved maintenance records require a resolution."
        });

    }


    const insert =
        db.prepare(`
            INSERT INTO maintenance (

                equipment_id,

                problem_type,

                problem_description,

                problem_status,

                resolution

            )

            VALUES (?, ?, ?, ?, ?)
        `);


    insert.run(

        equipment_id,

        problem_type,

        problem_description,

        problem_status,


        problem_status === "Resolved"
            ? resolution
            : null

    );


    res.status(201).json({
        message:
            "Maintenance record added successfully."
    });

});


// ========================================
// UPDATE MAINTENANCE RECORD
// ========================================

app.put("/api/maintenance/:id", (req, res) => {

    const {
        problem_type,
        problem_description,
        problem_status,
        resolution
    } = req.body;


    if (
        !problem_type ||
        !problem_description ||
        !problem_status
    ) {

        return res.status(400).json({
            error:
                "Problem type, description, and status are required."
        });

    }


    if (
        problem_status ===
            "Resolved" &&
        !resolution
    ) {

        return res.status(400).json({
            error:
                "Resolved records require a resolution."
        });

    }


    const result =
        db.prepare(`
            UPDATE maintenance

            SET
                problem_type = ?,

                problem_description = ?,

                problem_status = ?,

                resolution = ?

            WHERE maintenance_id = ?
        `).run(

            problem_type,

            problem_description,

            problem_status,


            problem_status ===
                "Resolved"
                ? resolution
                : null,


            req.params.id

        );


    if (result.changes === 0) {

        return res.status(404).json({
            error:
                "Maintenance record not found."
        });

    }


    res.json({
        message:
            "Maintenance record updated."
    });

});


// ========================================
// DELETE MAINTENANCE RECORD
// ========================================

app.delete("/api/maintenance/:id", (req, res) => {

    const result =
        db.prepare(`
            DELETE FROM maintenance

            WHERE maintenance_id = ?
        `).run(
            req.params.id
        );


    if (result.changes === 0) {

        return res.status(404).json({
            error:
                "Maintenance record not found."
        });

    }


    res.json({
        message:
            "Maintenance record deleted."
    });

});

// ========================================
// MEDICATIONS
// ========================================

app.get("/api/medications", (req, res) => {

    const medications =
        db.prepare(`
            SELECT *
            FROM medications
            ORDER BY name
        `).all();

    res.json(medications);
});


app.post("/api/medications", (req, res) => {

    const {
        medication_id,
        name,
        description,
        recommended_dosage,
        recommended_frequency,
        side_effects,
        drug_interactions
    } = req.body;


    if (
        !medication_id ||
        !name ||
        !description ||
        !recommended_dosage ||
        !recommended_frequency
    ) {

        return res.status(400).json({
            error:
                "Required medication information is missing"
        });
    }


    try {

        db.prepare(`
            INSERT INTO medications (
                medication_id,
                name,
                description,
                recommended_dosage,
                recommended_frequency,
                side_effects,
                drug_interactions
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
            medication_id,
            name,
            description,
            recommended_dosage,
            recommended_frequency,
            side_effects || null,
            drug_interactions || null
        );


        res.status(201).json({
            message:
                "Medication added successfully"
        });

    } catch (error) {

        res.status(400).json({
            error:
                "Medication ID already exists"
        });
    }
});


// ========================================
// PRESCRIPTIONS
// ========================================

app.get("/api/prescriptions", (req, res) => {

    const search =
        (req.query.search || "").trim();


    const prescriptions =
        db.prepare(`
            SELECT
                p.prescription_id,
                p.patient_name,
                p.physician_name,
                p.medication_id,
                m.name AS medication_name,
                p.dosage,
                p.frequency,
                p.date_filled,
                p.pharmacist
            FROM prescriptions p
            JOIN medications m
                ON p.medication_id =
                   m.medication_id
            WHERE
                p.prescription_id LIKE ?
                OR p.patient_name LIKE ?
                OR m.name LIKE ?
            ORDER BY
                p.date_filled DESC,
                p.prescription_id
        `).all(
            "%" + search + "%",
            "%" + search + "%",
            "%" + search + "%"
        );


    res.json(prescriptions);
});


app.post("/api/prescriptions", (req, res) => {

    const {
        prescription_id,
        patient_name,
        physician_name,
        medication_id,
        dosage,
        frequency,
        date_filled,
        pharmacist
    } = req.body;


    if (
        !prescription_id ||
        !patient_name ||
        !physician_name ||
        !medication_id ||
        !dosage ||
        !frequency ||
        !date_filled ||
        !pharmacist
    ) {

        return res.status(400).json({
            error:
                "Required prescription information is missing"
        });
    }


    const medication =
        db.prepare(`
            SELECT medication_id
            FROM medications
            WHERE medication_id = ?
        `).get(medication_id);


    if (!medication) {

        return res.status(400).json({
            error:
                "The selected medication does not exist"
        });
    }


    try {

        db.prepare(`
            INSERT INTO prescriptions (
                prescription_id,
                patient_name,
                physician_name,
                medication_id,
                dosage,
                frequency,
                date_filled,
                pharmacist
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            prescription_id,
            patient_name,
            physician_name,
            medication_id,
            dosage,
            frequency,
            date_filled,
            pharmacist
        );


        res.status(201).json({
            message:
                "Prescription added successfully"
        });

    } catch (error) {

        res.status(400).json({
            error:
                "Prescription ID already exists"
        });
    }
});


app.delete(
    "/api/prescriptions/:id",
    (req, res) => {

        const result =
            db.prepare(`
                DELETE FROM prescriptions
                WHERE prescription_id = ?
            `).run(req.params.id);


        if (result.changes === 0) {

            return res.status(404).json({
                error:
                    "Prescription not found"
            });
        }


        res.json({
            message:
                "Prescription deleted successfully"
        });
    }
);


// ========================================
// PHARMACY REPORTS
// ========================================

app.get(
    "/api/pharmacy/reports",
    (req, res) => {

        const type =
            req.query.type || "patient";

        const name =
            (req.query.name || "").trim();

        const startDate =
            req.query.startDate || "";

        const endDate =
            req.query.endDate || "";


        const dates = [];

        let dateFilter = "";


        if (startDate) {

            dateFilter +=
                " AND p.date_filled >= ?";

            dates.push(startDate);
        }


        if (endDate) {

            dateFilter +=
                " AND p.date_filled <= ?";

            dates.push(endDate);
        }


        if (type === "monthly") {

            const results =
                db.prepare(`
                    SELECT
                        substr(
                            p.date_filled,
                            1,
                            7
                        ) AS month,

                        m.name AS medication_name,

                        p.physician_name,

                        COUNT(*) AS
                            total_prescriptions

                    FROM prescriptions p

                    JOIN medications m
                        ON p.medication_id =
                           m.medication_id

                    WHERE 1 = 1
                    ${dateFilter}

                    GROUP BY
                        month,
                        m.name,
                        p.physician_name

                    ORDER BY
                        month DESC,
                        m.name,
                        p.physician_name
                `).all(...dates);


            return res.json(results);
        }


        if (!name) {

            return res.status(400).json({
                error:
                    "Enter a patient or physician name"
            });
        }


        const field =
            type === "physician"
                ? "p.physician_name"
                : "p.patient_name";


        const results =
            db.prepare(`
                SELECT
                    p.prescription_id,
                    p.patient_name,
                    p.physician_name,
                    m.name AS medication_name,
                    p.dosage,
                    p.frequency,
                    p.date_filled,
                    p.pharmacist

                FROM prescriptions p

                JOIN medications m
                    ON p.medication_id =
                       m.medication_id

                WHERE
                    ${field} LIKE ?
                    ${dateFilter}

                ORDER BY
                    p.date_filled DESC
            `).all(
                "%" + name + "%",
                ...dates
            );


        res.json(results);
    }
);

// ========================================
// START SERVER
// ========================================

app.listen(3000, () => {

    console.log(
        "Health Track running at http://localhost:3000"
    );

});