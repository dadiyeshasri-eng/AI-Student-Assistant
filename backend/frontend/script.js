const API_URL = "http://localhost:5001/api/students";

// Switch to Login
function showLogin() {
    document.getElementById("loginForm").classList.remove("hidden");
    document.getElementById("registerForm").classList.add("hidden");

    document.getElementById("loginTab").classList.add("active");
    document.getElementById("registerTab").classList.remove("active");

    document.getElementById("message").textContent = "";
}

// Switch to Register
function showRegister() {
    document.getElementById("registerForm").classList.remove("hidden");
    document.getElementById("loginForm").classList.add("hidden");

    document.getElementById("registerTab").classList.add("active");
    document.getElementById("loginTab").classList.remove("active");

    document.getElementById("message").textContent = "";
}

// Student Registration
document.getElementById("registerForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const student = {
        name: document.getElementById("registerName").value,
        email: document.getElementById("registerEmail").value,
        password: document.getElementById("registerPassword").value,
        course: document.getElementById("registerCourse").value
    };

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(student)
        });

        const data = await response.json();

        document.getElementById("message").textContent =
            data.message || data.error || "Registration completed.";

        if (response.ok) {
            document.getElementById("registerForm").reset();
            showLogin();
            document.getElementById("message").textContent =
                "Registration successful! Please login.";
        }

    } catch (error) {
        document.getElementById("message").textContent =
            "Unable to connect to server. Please try again.";
    }
});

// Student Login
document.getElementById("loginForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const student = {
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
    };

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(student)
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem("studentToken", data.token);
            localStorage.setItem("studentName", data.student.name);
            localStorage.setItem("studentEmail", data.student.email);

           window.location.href = "dashboard.html";
        } else {
            document.getElementById("message").textContent =
                data.message || data.error || "Login failed.";
        }

    } catch (error) {
        document.getElementById("message").textContent =
            "Unable to connect to server. Please try again.";
    }
});