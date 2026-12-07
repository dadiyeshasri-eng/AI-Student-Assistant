const API_URL = "http://localhost:5001/api/ai/ask";
const questionForm = document.getElementById("questionForm");
const questionInput = document.getElementById("questionInput");
const chatBox = document.getElementById("chatBox");
const subjectSelect = document.getElementById("subject");

function addMessage(sender, message, className) {
    const messageDiv = document.createElement("div");
    messageDiv.className = className;
    const heading = document.createElement("strong");
    heading.textContent = sender;
    const paragraph = document.createElement("p");
    paragraph.textContent = message;
    messageDiv.appendChild(heading); messageDiv.appendChild(paragraph);
    chatBox.appendChild(messageDiv); chatBox.scrollTop = chatBox.scrollHeight;
}

questionForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    const question = questionInput.value.trim();
    const subject = subjectSelect.value;
    if (!question) return;
    addMessage("You", question, "user-message"); questionInput.value = "";
    const askButton = questionForm.querySelector("button"); askButton.disabled = true; askButton.textContent = "Thinking...";
    try {
        const response = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, subject }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to get an answer.");
        addMessage("AI Assistant", data.answer || "No answer received.", "bot-message");
    } catch (error) {
        addMessage("AI Assistant", error.message === "Failed to fetch" ? "Unable to connect. Please check whether the backend is running." : error.message, "bot-message");
    } finally { askButton.disabled = false; askButton.textContent = "Ask AI"; }
});

function clearChat() {
    chatBox.innerHTML = "";
    addMessage("AI Assistant", "Hello! Welcome to your AI Doubt Solver. What would you like to learn today?", "bot-message");
}
