const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();

const db = new Database(
    path.join(__dirname, "healthtrack.db")
);

db.pragma("foreign_keys = ON");


// ========================================
// MIDDLEWARE
// ========================================

app.use(express.json());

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
`);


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
// START SERVER
// ========================================

app.listen(3000, () => {

    console.log(
        "Health Track running at http://localhost:3000"
    );

});