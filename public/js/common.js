function addCell(row, value) {

    const cell =
        document.createElement("td");

    cell.textContent =
        value ?? "";

    row.appendChild(cell);
}


async function setupNavigation() {
    const nav = document.querySelector(".nav");
    if (!nav) return;

    // Remove duplicate Maintenance Records links.
    let maintenanceFound = false;

    nav.querySelectorAll("a").forEach(link => {
        const label = link.textContent
            .trim()
            .replace(/\s+/g, " ")
            .toLowerCase();

        if (label === "maintenance records") {
            if (maintenanceFound) {
                link.remove();
            } else {
                maintenanceFound = true;
            }
        }
    });

    // Remove all existing Sign Out controls.
    nav.querySelectorAll("a, button").forEach(element => {
        const label = element.textContent
            .trim()
            .replace(/\s+/g, " ")
            .toLowerCase();

        if (
            label === "sign out" ||
            element.id === "signOutLink" ||
            element.classList.contains("signout-btn")
        ) {
            element.remove();
        }
    });

    try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) {
            nav.querySelector('a[href="/users.html"]')?.remove();
            return;
        }

        const { user } = await response.json();

        // Remove Login links when authenticated.
        nav.querySelectorAll(
            'a[href="/login.html"], a.login-link'
        ).forEach(link => link.remove());

        const usersLink = nav.querySelector(
            'a[href="/users.html"]'
        );

        // User Management is admin-only.
        if (user.role === "admin") {
            if (!usersLink) {
                const link = document.createElement("a");
                link.href = "/users.html";
                link.textContent = "User Management";
                nav.appendChild(link);
            }
        } else {
            usersLink?.remove();
        }

        // Create exactly one Sign Out control.
        const signOut = document.createElement("a");

        signOut.href = "#";
        signOut.id = "signOutLink";
        signOut.className = "signout-link";
        signOut.setAttribute("aria-label", "Sign Out");

        signOut.innerHTML = `
            <svg width="18" height="18"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="2"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            <span>Sign Out</span>
        `;

        signOut.addEventListener("click", async event => {
            event.preventDefault();

            try {
                const result = await fetch("/api/auth/logout", {
                    method: "POST"
                });

                if (!result.ok) {
                    throw new Error("Sign out failed.");
                }

                window.location.replace("/login.html");

            } catch (error) {
                alert("Unable to sign out.");
            }
        });

        nav.appendChild(signOut);

    } catch (error) {
        console.error("Navigation error:", error);
    }
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        setupNavigation
    );
} else {
    setupNavigation();
}



