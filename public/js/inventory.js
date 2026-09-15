let equipmentRecords = [];

let selectedEquipmentId = null;


// ===================================
// LOAD / SEARCH EQUIPMENT
// ===================================

async function loadEquipment() {

    const search =
        document
            .getElementById("search")
            .value;


    const response =
        await fetch(
            "/api/equipment?search=" +
            encodeURIComponent(search)
        );


    if (!response.ok) {

        alert(
            "Unable to load equipment."
        );

        return;
    }


    equipmentRecords =
        await response.json();


    const table =
        document.getElementById(
            "equipmentTable"
        );


    table.innerHTML = "";


    if (equipmentRecords.length === 0) {

        const row =
            document.createElement("tr");

        const cell =
            document.createElement("td");

        cell.colSpan = 11;

        cell.textContent =
            "No equipment found.";

        row.appendChild(cell);

        table.appendChild(row);

        return;
    }


    equipmentRecords.forEach(item => {

        const row =
            document.createElement("tr");


        addCell(
            row,
            item.equipment_id
        );

        addCell(
            row,
            item.equipment_type
        );

        addCell(
            row,
            item.description
        );

        addCell(
            row,
            item.department
        );

        addCell(
            row,
            item.ownership
        );

        addCell(
            row,
            item.purchase_date
        );

        addCell(
            row,
            item.warranty_info
        );

        addCell(
            row,
            item.lease_start
        );

        addCell(
            row,
            item.lease_end
        );

        addCell(
            row,
            item.lease_company
        );


        const actionCell =
            document.createElement("td");


        const editButton =
            document.createElement(
                "button"
            );

        editButton.textContent =
            "Edit";

        editButton.onclick = () =>
            editEquipment(
                item.equipment_id
            );


        const deleteButton =
            document.createElement(
                "button"
            );

        deleteButton.textContent =
            "Delete";

        deleteButton.onclick = () =>
            deleteEquipment(
                item.equipment_id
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
    });
}


// ===================================
// OPEN EDIT FORM
// ===================================

function editEquipment(id) {

    const item =
        equipmentRecords.find(
            equipment =>
                equipment.equipment_id === id
        );


    if (!item) {
        return;
    }


    selectedEquipmentId = id;


    document.getElementById(
        "editSection"
    ).style.display = "block";


    document.getElementById(
        "editId"
    ).textContent =
        item.equipment_id;


    document.getElementById(
        "editType"
    ).value =
        item.equipment_type;


    document.getElementById(
        "editDescription"
    ).value =
        item.description;


    document.getElementById(
        "editDepartment"
    ).value =
        item.department;


    document.getElementById(
        "editOwnership"
    ).value =
        item.ownership;


    document.getElementById(
        "editPurchaseDate"
    ).value =
        item.purchase_date || "";


    document.getElementById(
        "editWarranty"
    ).value =
        item.warranty_info || "";


    document.getElementById(
        "editLeaseStart"
    ).value =
        item.lease_start || "";


    document.getElementById(
        "editLeaseEnd"
    ).value =
        item.lease_end || "";


    document.getElementById(
        "editLeaseCompany"
    ).value =
        item.lease_company || "";


    document.getElementById(
        "editMessage"
    ).textContent = "";


    updateEditOwnershipFields();


    document.getElementById(
        "editSection"
    ).scrollIntoView({
        behavior: "smooth"
    });
}


// ===================================
// OWNED / LEASED EDIT FORM
// ===================================

const editOwnership =
    document.getElementById(
        "editOwnership"
    );


function updateEditOwnershipFields() {

    const owned =
        document.getElementById(
            "editOwnedFields"
        );

    const leased =
        document.getElementById(
            "editLeasedFields"
        );


    if (
        editOwnership.value === "Owned"
    ) {

        owned.style.display =
            "block";

        leased.style.display =
            "none";

    } else {

        owned.style.display =
            "none";

        leased.style.display =
            "block";
    }
}


editOwnership.addEventListener(
    "change",
    updateEditOwnershipFields
);


// ===================================
// SAVE EQUIPMENT EDIT
// ===================================

async function saveEdit() {

    if (!selectedEquipmentId) {
        return;
    }


    const equipment = {

        equipment_type:
            document
                .getElementById(
                    "editType"
                )
                .value
                .trim(),

        description:
            document
                .getElementById(
                    "editDescription"
                )
                .value
                .trim(),

        department:
            document
                .getElementById(
                    "editDepartment"
                )
                .value
                .trim(),

        ownership:
            editOwnership.value,

        purchase_date:
            document.getElementById(
                "editPurchaseDate"
            ).value,

        warranty_info:
            document
                .getElementById(
                    "editWarranty"
                )
                .value
                .trim(),

        lease_start:
            document.getElementById(
                "editLeaseStart"
            ).value,

        lease_end:
            document.getElementById(
                "editLeaseEnd"
            ).value,

        lease_company:
            document
                .getElementById(
                    "editLeaseCompany"
                )
                .value
                .trim()
    };


    const message =
        document.getElementById(
            "editMessage"
        );


    if (
        !equipment.equipment_type ||
        !equipment.description ||
        !equipment.department
    ) {

        message.textContent =
            "Type, description, and department are required.";

        return;
    }


    if (
        equipment.ownership ===
            "Owned" &&
        (
            !equipment.purchase_date ||
            !equipment.warranty_info
        )
    ) {

        message.textContent =
            "Owned equipment requires purchase date and warranty information.";

        return;
    }


    if (
        equipment.ownership ===
            "Leased" &&
        (
            !equipment.lease_start ||
            !equipment.lease_end ||
            !equipment.lease_company
        )
    ) {

        message.textContent =
            "Leased equipment requires lease dates and company.";

        return;
    }


    const response =
        await fetch(
            "/api/equipment/" +
            selectedEquipmentId,
            {
                method: "PUT",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify(
                        equipment
                    )
            }
        );


    const result =
        await response.json();


    if (response.ok) {

        alert(
            "Equipment updated successfully."
        );

        cancelEdit();

        loadEquipment();

    } else {

        message.textContent =
            result.error;
    }
}


// ===================================
// DELETE EQUIPMENT
// ===================================

async function deleteEquipment(id) {

    const confirmed =
        confirm(
            "Delete equipment " +
            id +
            "?\n\nIts maintenance records will also be deleted."
        );


    if (!confirmed) {
        return;
    }


    const response =
        await fetch(
            "/api/equipment/" + id,
            {
                method: "DELETE"
            }
        );


    const result =
        await response.json();


    if (response.ok) {

        alert(
            "Equipment deleted."
        );


        if (
            selectedEquipmentId === id
        ) {
            cancelEdit();
        }


        loadEquipment();

    } else {

        alert(result.error);
    }
}


// ===================================
// CANCEL EDIT
// ===================================

function cancelEdit() {

    selectedEquipmentId = null;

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

    loadEquipment();
}


// Search when Enter is pressed

document
    .getElementById("search")
    .addEventListener(
        "keydown",
        function(event) {

            if (event.key === "Enter") {

                loadEquipment();
            }
        }
    );


// ===================================
// START PAGE
// ===================================

loadEquipment();