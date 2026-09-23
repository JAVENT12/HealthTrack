let prescriptionRecords = [];


// ===================================
// HELPER FUNCTIONS
// ===================================

function showMessage(elementId, message, isError = false) {

    const element =
        document.getElementById(elementId);

    element.textContent = message;

    element.style.color =
        isError ? "#b00020" : "#1769aa";
}


async function readResponse(response) {

    const data =
        await response.json().catch(() => ({}));

    if (!response.ok) {

        throw new Error(
            data.error ||
            "The request could not be completed."
        );
    }

    return data;
}


// ===================================
// LOAD MEDICATIONS
// ===================================

async function loadMedications() {

    try {

        const response =
            await fetch("/api/medications");

        const medications =
            await readResponse(response);


        const dropdown =
            document.getElementById(
                "prescriptionMedication"
            );

        const table =
            document.getElementById(
                "medicationTable"
            );


        dropdown.innerHTML =
            '<option value="">Select Medication</option>';

        table.innerHTML = "";


        if (medications.length === 0) {

            const row =
                document.createElement("tr");

            const cell =
                document.createElement("td");

            cell.colSpan = 7;

            cell.textContent =
                "No medications found.";

            row.appendChild(cell);

            table.appendChild(row);

            return;
        }


        medications.forEach(medication => {

            const option =
                document.createElement("option");

            option.value =
                medication.medication_id;

            option.textContent =
                medication.medication_id +
                " - " +
                medication.name;

            dropdown.appendChild(option);


            const row =
                document.createElement("tr");

            addCell(row, medication.medication_id);
            addCell(row, medication.name);
            addCell(row, medication.description);
            addCell(row, medication.recommended_dosage);
            addCell(row, medication.recommended_frequency);
            addCell(row, medication.side_effects);
            addCell(row, medication.drug_interactions);

            table.appendChild(row);
        });

    } catch (error) {

        showMessage(
            "medicationMessage",
            error.message,
            true
        );
    }
}


// ===================================
// ADD MEDICATION
// ===================================

document
    .getElementById("medicationForm")
    .addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();


            const medication = {

                medication_id:
                    document
                        .getElementById("medicationId")
                        .value
                        .trim(),

                name:
                    document
                        .getElementById("medicationName")
                        .value
                        .trim(),

                description:
                    document
                        .getElementById(
                            "medicationDescription"
                        )
                        .value
                        .trim(),

                recommended_dosage:
                    document
                        .getElementById(
                            "recommendedDosage"
                        )
                        .value
                        .trim(),

                recommended_frequency:
                    document
                        .getElementById(
                            "recommendedFrequency"
                        )
                        .value
                        .trim(),

                side_effects:
                    document
                        .getElementById("sideEffects")
                        .value
                        .trim(),

                drug_interactions:
                    document
                        .getElementById(
                            "drugInteractions"
                        )
                        .value
                        .trim()
            };


            try {

                const response =
                    await fetch(
                        "/api/medications",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify(
                                    medication
                                )
                        }
                    );


                const result =
                    await readResponse(response);


                showMessage(
                    "medicationMessage",
                    result.message
                );


                event.target.reset();

                await loadMedications();

            } catch (error) {

                showMessage(
                    "medicationMessage",
                    error.message,
                    true
                );
            }
        }
    );


// ===================================
// LOAD / SEARCH PRESCRIPTIONS
// ===================================

async function loadPrescriptions() {

    const search =
        document
            .getElementById(
                "prescriptionSearch"
            )
            .value
            .trim();


    try {

        const response =
            await fetch(
                "/api/prescriptions?search=" +
                encodeURIComponent(search)
            );


        prescriptionRecords =
            await readResponse(response);


        const table =
            document.getElementById(
                "prescriptionTable"
            );


        table.innerHTML = "";


        if (
            prescriptionRecords.length === 0
        ) {

            const row =
                document.createElement("tr");

            const cell =
                document.createElement("td");

            cell.colSpan = 9;

            cell.textContent =
                "No prescriptions found.";

            row.appendChild(cell);

            table.appendChild(row);

            return;
        }


        prescriptionRecords.forEach(
            prescription => {

                const row =
                    document.createElement("tr");


                addCell(
                    row,
                    prescription.prescription_id
                );

                addCell(
                    row,
                    prescription.patient_name
                );

                addCell(
                    row,
                    prescription.physician_name
                );

                addCell(
                    row,
                    prescription.medication_name
                );

                addCell(
                    row,
                    prescription.dosage
                );

                addCell(
                    row,
                    prescription.frequency
                );

                addCell(
                    row,
                    prescription.date_filled
                );

                addCell(
                    row,
                    prescription.pharmacist
                );


                const actionCell =
                    document.createElement("td");

                const deleteButton =
                    document.createElement(
                        "button"
                    );

                deleteButton.textContent =
                    "Delete";

                deleteButton.onclick = () =>
                    deletePrescription(
                        prescription.prescription_id
                    );


                actionCell.appendChild(
                    deleteButton
                );

                row.appendChild(actionCell);

                table.appendChild(row);
            }
        );

    } catch (error) {

        alert(error.message);
    }
}


// ===================================
// ADD PRESCRIPTION
// ===================================

document
    .getElementById("prescriptionForm")
    .addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();


            const prescription = {

                prescription_id:
                    document
                        .getElementById(
                            "prescriptionId"
                        )
                        .value
                        .trim(),

                patient_name:
                    document
                        .getElementById(
                            "patientName"
                        )
                        .value
                        .trim(),

                physician_name:
                    document
                        .getElementById(
                            "physicianName"
                        )
                        .value
                        .trim(),

                medication_id:
                    document
                        .getElementById(
                            "prescriptionMedication"
                        )
                        .value,

                dosage:
                    document
                        .getElementById("dosage")
                        .value
                        .trim(),

                frequency:
                    document
                        .getElementById("frequency")
                        .value
                        .trim(),

                date_filled:
                    document
                        .getElementById("dateFilled")
                        .value,

                pharmacist:
                    document
                        .getElementById("pharmacist")
                        .value
                        .trim()
            };


            try {

                const response =
                    await fetch(
                        "/api/prescriptions",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify(
                                    prescription
                                )
                        }
                    );


                const result =
                    await readResponse(response);


                showMessage(
                    "prescriptionMessage",
                    result.message
                );


                event.target.reset();

                await loadPrescriptions();

            } catch (error) {

                showMessage(
                    "prescriptionMessage",
                    error.message,
                    true
                );
            }
        }
    );


// ===================================
// DELETE PRESCRIPTION
// ===================================

async function deletePrescription(id) {

    const confirmed =
        confirm(
            "Delete prescription " +
            id +
            "?"
        );


    if (!confirmed) {
        return;
    }


    try {

        const response =
            await fetch(
                "/api/prescriptions/" +
                encodeURIComponent(id),
                {
                    method: "DELETE"
                }
            );


        await readResponse(response);

        await loadPrescriptions();

    } catch (error) {

        alert(error.message);
    }
}


// ===================================
// CLEAR SEARCH
// ===================================

function clearPrescriptionSearch() {

    document.getElementById(
        "prescriptionSearch"
    ).value = "";

    loadPrescriptions();
}


// ===================================
// GENERATE REPORT
// ===================================

async function generateReport() {

    const type =
        document.getElementById(
            "reportType"
        ).value;

    const name =
        document.getElementById(
            "reportName"
        ).value.trim();

    const startDate =
        document.getElementById(
            "reportStartDate"
        ).value;

    const endDate =
        document.getElementById(
            "reportEndDate"
        ).value;


    const url =
        "/api/pharmacy/reports?" +
        "type=" +
        encodeURIComponent(type) +
        "&name=" +
        encodeURIComponent(name) +
        "&startDate=" +
        encodeURIComponent(startDate) +
        "&endDate=" +
        encodeURIComponent(endDate);


    try {

        const response =
            await fetch(url);

        const results =
            await readResponse(response);


        const reportSection =
            document.getElementById(
                "reportSection"
            );

        const tableHead =
            document.getElementById(
                "reportTableHead"
            );

        const tableBody =
            document.getElementById(
                "reportTableBody"
            );


        tableHead.innerHTML = "";
        tableBody.innerHTML = "";

        reportSection.style.display =
            "block";


        if (type === "monthly") {

            tableHead.innerHTML = `
                <tr>
                    <th>Month</th>
                    <th>Medication</th>
                    <th>Physician</th>
                    <th>Total Prescriptions</th>
                </tr>
            `;


            results.forEach(result => {

                const row =
                    document.createElement("tr");

                addCell(row, result.month);
                addCell(row, result.medication_name);
                addCell(row, result.physician_name);
                addCell(row, result.total_prescriptions);

                tableBody.appendChild(row);
            });

        } else {

            tableHead.innerHTML = `
                <tr>
                    <th>Prescription ID</th>
                    <th>Patient</th>
                    <th>Physician</th>
                    <th>Medication</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Date Filled</th>
                    <th>Pharmacist</th>
                </tr>
            `;


            results.forEach(result => {

                const row =
                    document.createElement("tr");

                addCell(row, result.prescription_id);
                addCell(row, result.patient_name);
                addCell(row, result.physician_name);
                addCell(row, result.medication_name);
                addCell(row, result.dosage);
                addCell(row, result.frequency);
                addCell(row, result.date_filled);
                addCell(row, result.pharmacist);

                tableBody.appendChild(row);
            });
        }


        if (results.length === 0) {

            const row =
                document.createElement("tr");

            const cell =
                document.createElement("td");

            cell.colSpan =
                type === "monthly" ? 4 : 8;

            cell.textContent =
                "No report results found.";

            row.appendChild(cell);

            tableBody.appendChild(row);
        }


        showMessage(
            "reportMessage",
            results.length +
            " report result(s) found."
        );

    } catch (error) {

        showMessage(
            "reportMessage",
            error.message,
            true
        );
    }
}


// ===================================
// INITIAL PAGE LOAD
// ===================================

document.addEventListener(
    "DOMContentLoaded",
    async function() {

        await loadMedications();

        await loadPrescriptions();
    }
);