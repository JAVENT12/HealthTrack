document.getElementById('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = document.getElementById('loginMessage');
  const button = document.getElementById('loginButton');
  message.textContent = '';
  button.disabled = true;

  try {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Login failed.');

    window.location.href = '/index.html';
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});


const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const createOption = document.getElementById("createAccountOption");

document.getElementById("showRegister").addEventListener("click", () => {
    loginForm.hidden = true;
    createOption.hidden = true;
    registerForm.hidden = false;
});

document.getElementById("showLogin").addEventListener("click", () => {
    registerForm.hidden = true;
    loginForm.hidden = false;
    createOption.hidden = false;
});

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = document.getElementById("registerMessage");
    const button = document.getElementById("registerButton");

    const username = document.getElementById("newUsername").value.trim();
    const employeeNumber = document.getElementById("employeeNumber").value.trim();
    const jobTitle = document.getElementById("jobTitle").value.trim();
    const password = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    message.textContent = "";

    if (password.length < 12) {
        message.textContent = "Password must be at least 12 characters.";
        return;
    }

    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
    }

    button.disabled = true;

    try {
        const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                username,
                employeeNumber,
                jobTitle,
                password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Registration failed.");
        }

        registerForm.reset();
        document.getElementById("showLogin").click();

        document.getElementById("loginMessage").textContent =
            result.message;

    } catch (error) {
        message.textContent = error.message;
    } finally {
        button.disabled = false;
    }
});

