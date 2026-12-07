const token = localStorage.getItem("studentToken");
const studentName = localStorage.getItem("studentName");
if (!token) window.location.href = "index.html";
document.getElementById("studentName").textContent = studentName || "Student";

function logout() {
    localStorage.removeItem("studentToken");
    localStorage.removeItem("studentName");
    window.location.replace("index.html");
}

function openFeature(feature) {
    if (feature === "doubt") window.location.href = "doubt.html";
    else alert(feature.charAt(0).toUpperCase() + feature.slice(1) + " is coming soon!");
}

function testlogout() { logout(); }
