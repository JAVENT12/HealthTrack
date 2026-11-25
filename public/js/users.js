
async function loadUsers() {
    const table = document.getElementById(
        "usersTable"
    );

    const message = document.getElementById(
        "userMessage"
    );

    if (!table || !message) return;

    try {
        const [userResponse, meResponse] =
            await Promise.all([
                fetch("/api/auth/users"),
                fetch("/api/auth/me")
            ]);

        const list = await userResponse.json();
        const me = await meResponse.json();

        if (!userResponse.ok) {
            throw new Error(
                list.error || "Unable to load users."
            );
        }

        if (!meResponse.ok) {
            throw new Error(
                "Session expired. Please log in."
            );
        }

        table.replaceChildren();

        list.forEach(user => {
            const row = document.createElement("tr");

            const values = [
                user.username,
                user.employee_number,
                user.job_title
            ];

            values.forEach(value => {
                const cell = document.createElement("td");

                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            const roleCell = document.createElement("td");
            const select = document.createElement("select");

            ["staff", "admin"].forEach(role => {
                const option = document.createElement("option");

                option.value = role;
                option.textContent = role;

                select.appendChild(option);
            });

            select.value = user.role;

            // Prevent an admin changing their own role.
            select.disabled =
                user.user_id === me.user.userId;

            select.addEventListener(
                "change",
                async () => {
                    select.disabled = true;
                    message.textContent = "";

                    try {
                        const response = await fetch(
                            `/api/auth/users/${user.user_id}/role`,
                            {
                                method: "PATCH",
                                headers: {
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    role: select.value
                                })
                            }
                        );

                        const result = await response.json();

                        if (!response.ok) {
                            throw new Error(
                                result.error || "Update failed."
                            );
                        }

                        user.role = select.value;
                        message.textContent = result.message;

                    } catch (error) {
                        select.value = user.role;
                        message.textContent = error.message;

                    } finally {
                        select.disabled = false;
                    }
                }
            );

            roleCell.appendChild(select);
            row.appendChild(roleCell);
            table.appendChild(row);
        });

    } catch (error) {
        message.textContent = error.message;
    }
}

loadUsers();
