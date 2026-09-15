let maintenanceRecords = [];

let selectedMaintenanceId = null;


// ===================================
// LOAD / SEARCH MAINTENANCE
// ===================================

async function loadMaintenance() {

    const search =
        document
            .getElementById("search")
            .value;


    const status =
        document
            .getElementById(
                "statusFilter"
            )
            .value;


    const url =
        "/api/maintenance?search=" +
        encodeURIComponent(search) +
        "&status=" +
        encodeURIComponent(status);


    const response =
        await fetch(url);


    if (!response.ok) {

        alert(
            "Unable to load maintenance records."
        );

        return;
    }


    maintenanceRecords =
        await response.json();


    const table =
        document.getElementById(
            "maintenanceTable"
        );


    table.innerHTML = "";


    if (
        maintenanceRecords.length === 0
    ) {

        const row =
            document.createElement("tr");

        const cell =
            document.createElement("td");

        cell.colSpan = 7;

        cell.textContent =
            "No maintenance records found.";

        row.appendChild(cell);

        table.appendChild(row);

        return;
    }


    maintenanceRecords.forEach(
        record => {

            const row =
                document.createElement(
                    "tr"
                );


            addCell(
                row,
                record.maintenance_id
            );

            addCell(
                row,
                record.equipment_id
            );

            addCell(
                row,
                record.problem_type
            );

            addCell(
                row,
                record.problem_description
            );

            addCell(
                row,
                record.problem_status
            );

            addCell(
                row,
                record.resolution
            );


            const actionCell =
                document.createElement(
                    "td"
                );


            const editButton =
                document.createElement(
                    "button"
                );

            editButton.textContent =
                "Edit";

            editButton.onclick = () =>
                editMaintenance(
                    record.maintenance_id
                );


            const deleteButton =
                document.createElement(
                    "button"
                );

            deleteButton.textContent =
                "Delete";

            deleteButton.onclick = () =>
                deleteMaintenance(
                    record.maintenance_id
                );


            actionCell.appendChild(
                editButton
            );

            actionCell.appendChild(
                deleteButton
            );

            row.appendChild(
                actionCell
            );

            table.appendChild(row);
        }
    );
}


// ===================================
// EDIT MAINTENANCE
// ===================================

function editMaintenance(id) {

    const record =
        maintenanceRecords.find(
            item =>
                item.maintenance_id === id
        );


    if (!record) {
        return;
    }


    selectedMaintenanceId = id;


    document.getElementById(
        "editSection"
    ).style.display = "block";


    document.getElementById(
        "editMaintenanceId"
    ).textContent =
        record.maintenance_id;


    document.getElementById(
        "editEquipmentId"
    ).textContent =
        record.equipment_id;


    document.getElementById(
        "editProblemType"
    ).value =
        record.problem_type;


    document.getElementById(
        "editProblemDescription"
    ).value =
        record.problem_description;


    document.getElementById(
        "editProblemStatus"
    ).value =
        record.problem_status;


    document.getElementById(
        "editResolution"
    ).value =
        record.resolution || "";


    updateEditResolutionField();


    document.getElementById(
        "editSection"
    ).scrollIntoView({
        behavior: "smooth"
    });
}


// ===================================
// RESOLUTION FIELD
// ===================================

const editStatus =
    document.getElementById(
        "editProblemStatus"
    );

const editResolution =
    document.getElementById(
        "editResolution"
    );


function updateEditResolutionField() {

    if (
        editStatus.value ===
        "Resolved"
    ) {

        editResolution.disabled =
            false;

        editResolution.required =
            true;

        editResolution.placeholder =
            "Describe how the problem was resolved";

    } else {

        editResolution.disabled =
            true;

        editResolution.required =
            false;

        editResolution.value = "";

        editResolution.placeholder =
            "Available when status is Resolved";
    }
}


editStatus.addEventListener(
    "change",
    updateEditResolutionField
);


// ===================================
// SAVE MAINTENANCE EDIT
// ===================================

async function saveEdit() {

    if (!selectedMaintenanceId) {
        return;
    }


    const maintenance = {

        problem_type:
            document
                .getElementById(
                    "editProblemType"
                )
                .value
                .trim(),

        problem_description:
            document
                .getElementById(
                    "editProblemDescription"
                )
                .value
                .trim(),

        problem_status:
            editStatus.value,

        resolution:
            editResolution
                .value
                .trim()
    };


    if (
        !maintenance.problem_type ||
        !maintenance.problem_description
    ) {

        alert(
            "Problem type and description are required."
        );

        return;
    }


    if (
        maintenance.problem_status ===
            "Resolved" &&
        !maintenance.resolution
    ) {

        alert(
            "Resolved records require a resolution."
        );

        return;
    }


    const response =
        await fetch(
            "/api/maintenance/" +
            selectedMaintenanceId,
            {
                method: "PUT",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify(
                        maintenance
                    )
            }
        );


    const result =
        await response.json();


    if (response.ok) {

        alert(
            "Maintenance record updated."
        );

        cancelEdit();

        loadMaintenance();

    } else {

        alert(result.error);
    }
}


// ===================================
// DELETE MAINTENANCE
// ===================================

async function deleteMaintenance(id) {

    const confirmed =
        confirm(
            "Are you sure you want to delete maintenance record " +
            id +
            "?"
        );


    if (!confirmed) {
        return;
    }


    const response =
        await fetch(
            "/api/maintenance/" + id,
            {
                method: "DELETE"
            }
        );


    const result =
        await response.json();


    if (response.ok) {

        alert(
            "Maintenance record deleted."
        );

        loadMaintenance();

    } else {

        alert(result.error);
    }
}


// ===================================
// CANCEL EDIT
// ===================================

function cancelEdit() {

    selectedMaintenanceId = null;

    document.getElementById(
        "editSection"
    ).style.display = "none";
}


// ===================================
// CLEAR SEARCH
// ===================================

function clearSearch() {

    document.getElementById(
        "search"
    ).value = "";

    document.getElementById(
        "statusFilter"
    ).value = "";

    loadMaintenance();
}


// Search with Enter

document
    .getElementById("search")
    .addEventListener(
        "keydown",
        function(event) {

            if (event.key === "Enter") {

                loadMaintenance();
            }
        }
    );


// ===================================
// START PAGE
// ===================================

loadMaintenance();