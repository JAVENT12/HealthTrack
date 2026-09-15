const ownership =
    document.getElementById("ownership");

const ownedFields =
    document.getElementById("ownedFields");

const leasedFields =
    document.getElementById("leasedFields");

const purchaseDate =
    document.getElementById("purchaseDate");

const warrantyInfo =
    document.getElementById("warrantyInfo");

const leaseStart =
    document.getElementById("leaseStart");

const leaseEnd =
    document.getElementById("leaseEnd");

const leaseCompany =
    document.getElementById("leaseCompany");

const problemStatus =
    document.getElementById("problemStatus");

const resolution =
    document.getElementById("resolution");


// ===================================
// OWNED / LEASED
// ===================================

function updateOwnershipFields() {

    if (ownership.value === "Owned") {

        ownedFields.style.display = "block";

        leasedFields.style.display = "none";

        purchaseDate.required = true;

        warrantyInfo.required = true;

        leaseStart.required = false;

        leaseEnd.required = false;

        leaseCompany.required = false;

    } else {

        ownedFields.style.display = "none";

        leasedFields.style.display = "block";

        purchaseDate.required = false;

        warrantyInfo.required = false;

        leaseStart.required = true;

        leaseEnd.required = true;

        leaseCompany.required = true;
    }
}


ownership.addEventListener(
    "change",
    updateOwnershipFields
);


// ===================================
// RESOLUTION FIELD
// ===================================

function updateResolutionField() {

    if (
        problemStatus.value ===
        "Resolved"
    ) {

        resolution.disabled = false;

        resolution.required = true;

        resolution.placeholder =
            "Describe how the problem was resolved";

    } else {

        resolution.disabled = true;

        resolution.required = false;

        resolution.value = "";

        resolution.placeholder =
            "Available when status is Resolved";
    }
}


problemStatus.addEventListener(
    "change",
    updateResolutionField
);


// ===================================
// LOAD EQUIPMENT DROPDOWN
// ===================================

async function loadEquipmentOptions() {

    const response =
        await fetch(
            "/api/equipment"
        );


    if (!response.ok) {

        console.error(
            "Unable to load equipment."
        );

        return;
    }


    const equipment =
        await response.json();


    const dropdown =
        document.getElementById(
            "maintenanceEquipmentId"
        );


    dropdown.innerHTML = "";


    const defaultOption =
        document.createElement(
            "option"
        );


    defaultOption.value = "";

    defaultOption.textContent =
        "Select Equipment";


    dropdown.appendChild(
        defaultOption
    );


    equipment.forEach(item => {

        const option =
            document.createElement(
                "option"
            );


        option.value =
            item.equipment_id;


        option.textContent =
            item.equipment_id +
            " - " +
            item.equipment_type;


        dropdown.appendChild(
            option
        );

    });
}


// ===================================
// ADD EQUIPMENT
// ===================================

document
    .getElementById(
        "equipmentForm"
    )
    .addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();


            const equipment = {

                equipment_id:
                    document
                        .getElementById(
                            "equipmentId"
                        )
                        .value
                        .trim(),

                equipment_type:
                    document
                        .getElementById(
                            "equipmentType"
                        )
                        .value
                        .trim(),

                description:
                    document
                        .getElementById(
                            "description"
                        )
                        .value
                        .trim(),

                department:
                    document
                        .getElementById(
                            "department"
                        )
                        .value
                        .trim(),

                ownership:
                    ownership.value,

                purchase_date:
                    purchaseDate.value,

                warranty_info:
                    warrantyInfo
                        .value
                        .trim(),

                lease_start:
                    leaseStart.value,

                lease_end:
                    leaseEnd.value,

                lease_company:
                    leaseCompany
                        .value
                        .trim()

            };


            const response =
                await fetch(
                    "/api/equipment",
                    {

                        method: "POST",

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


            const message =
                document.getElementById(
                    "equipmentMessage"
                );


            if (response.ok) {

                message.textContent =
                    "Equipment added successfully.";

                this.reset();

                ownership.value =
                    "Owned";

                updateOwnershipFields();

                loadEquipmentOptions();

            } else {

                message.textContent =
                    result.error;
            }
        }
    );


// ===================================
// ADD MAINTENANCE
// ===================================

document
    .getElementById(
        "maintenanceForm"
    )
    .addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();


            const maintenance = {

                equipment_id:
                    document
                        .getElementById(
                            "maintenanceEquipmentId"
                        )
                        .value,

                problem_type:
                    document
                        .getElementById(
                            "problemType"
                        )
                        .value
                        .trim(),

                problem_description:
                    document
                        .getElementById(
                            "problemDescription"
                        )
                        .value
                        .trim(),

                problem_status:
                    problemStatus.value,

                resolution:
                    resolution
                        .value
                        .trim()

            };


            const response =
                await fetch(
                    "/api/maintenance",
                    {

                        method: "POST",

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


            const message =
                document.getElementById(
                    "maintenanceMessage"
                );


            if (response.ok) {

                message.textContent =
                    "Maintenance record added successfully.";

                this.reset();

                problemStatus.value =
                    "Open";

                updateResolutionField();

            } else {

                message.textContent =
                    result.error;
            }
        }
    );


// ===================================
// PAGE STARTUP
// ===================================

updateOwnershipFields();

updateResolutionField();

loadEquipmentOptions();