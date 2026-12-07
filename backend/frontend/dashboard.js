const token = localStorage.getItem("studentToken");
const studentName = localStorage.getItem("studentName") || "Student";
const studentEmail = localStorage.getItem("studentEmail");

if (!token) {
    window.location.href = "index.html";
}

document.getElementById("studentName").textContent = studentName;

const storageNamespace = encodeURIComponent(studentEmail || studentName);
const scheduleKey = `studentSchedule:${storageNamespace}`;
const notesKey = `studentNotes:${storageNamespace}`;
const assessmentKey = `studentAssessments:${storageNamespace}`;

function logout() {
    localStorage.removeItem("studentToken");
    localStorage.removeItem("studentName");
    localStorage.removeItem("studentEmail");
    window.location.replace("index.html");
}

function openFeature(feature) {
    const destinations = {
        chat: "study-chat",
        quiz: "quiz-generator",
        planner: "study-schedule",
        notes: "notes-materials",
        assessments: "exam-assignments"
    };
    const destination = document.getElementById(destinations[feature]);
    if (destination) destination.scrollIntoView({ behavior: "smooth" });
}

function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatDate(value) {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" })
        .format(new Date(`${value}T00:00:00`));
}

function loadCollection(key, statusElement, description) {
    try {
        const collection = JSON.parse(localStorage.getItem(key) || "[]");
        if (!Array.isArray(collection)) throw new TypeError("Saved data is not a list.");
        return collection;
    } catch (error) {
        console.error(`Could not load ${description}.`, error);
        statusElement.textContent = `Saved ${description} could not be read.`;
        return [];
    }
}

function saveCollection(key, collection, statusElement, description) {
    try {
        localStorage.setItem(key, JSON.stringify(collection));
        statusElement.textContent = "";
        return true;
    } catch (error) {
        console.error(`Could not save ${description}.`, error);
        statusElement.textContent = `Could not save ${description}. Check your browser storage.`;
        return false;
    }
}

function createActionButton(label, action, id, ariaLabel) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.action = action;
    button.dataset.id = id;
    button.textContent = label;
    button.setAttribute("aria-label", ariaLabel);
    return button;
}

const scheduleMessage = document.getElementById("scheduleMessage");
const scheduleForm = document.getElementById("scheduleForm");
const scheduleDate = document.getElementById("scheduleDate");
const scheduleList = document.getElementById("scheduleList");
scheduleDate.min = localDateString();
let schedule = loadCollection(scheduleKey, scheduleMessage, "study schedule");

function updateDashboardStats() {
    document.getElementById("plannedSessionCount").textContent =
        schedule.filter((session) => !session.completed).length;
    document.getElementById("openAssignmentCount").textContent =
        assessments.filter((item) => item.type === "assignment" && !item.completed).length;
    document.getElementById("upcomingExamCount").textContent =
        assessments.filter((item) => item.type === "exam" && !item.completed && item.date >= localDateString()).length;
    document.getElementById("savedMaterialCount").textContent = notes.length;
}

function renderSchedule() {
    scheduleList.replaceChildren();

    if (schedule.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.className = "empty-item";
        emptyMessage.textContent = "No study sessions yet. Add one above.";
        scheduleList.appendChild(emptyMessage);
        updateDashboardStats();
        return;
    }

    [...schedule]
        .sort((first, second) =>
            new Date(`${first.date}T${first.time}`) - new Date(`${second.date}T${second.time}`)
        )
        .forEach((session) => {
            const item = document.createElement("li");
            item.className = session.completed ? "list-item completed" : "list-item";

            const details = document.createElement("div");
            details.className = "item-details";
            const title = document.createElement("strong");
            title.textContent = session.task;
            const dateTime = document.createElement("span");
            dateTime.textContent = `${formatDate(session.date)} at ${session.time}`;
            details.append(title, dateTime);

            const actions = document.createElement("div");
            actions.className = "item-actions";
            actions.append(
                createActionButton(
                    session.completed ? "Mark active" : "Mark done",
                    "toggle",
                    session.id,
                    `${session.completed ? "Mark active" : "Mark done"}: ${session.task}`
                ),
                createActionButton("Delete", "delete", session.id, `Delete: ${session.task}`)
            );
            item.append(details, actions);
            scheduleList.appendChild(item);
        });

    updateDashboardStats();
}

scheduleForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const nextSchedule = [...schedule, {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        task: document.getElementById("scheduleTask").value.trim(),
        date: scheduleDate.value,
        time: document.getElementById("scheduleTime").value,
        completed: false
    }];

    if (saveCollection(scheduleKey, nextSchedule, scheduleMessage, "your study schedule")) {
        schedule = nextSchedule;
        scheduleForm.reset();
        scheduleDate.min = localDateString();
        renderSchedule();
    }
});

scheduleList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const current = schedule.find((session) => session.id === button.dataset.id);
    if (!current) return;

    const nextSchedule = button.dataset.action === "toggle"
        ? schedule.map((session) => session.id === current.id
            ? { ...session, completed: !session.completed }
            : session)
        : schedule.filter((session) => session.id !== current.id);

    if (saveCollection(scheduleKey, nextSchedule, scheduleMessage, "your study schedule")) {
        schedule = nextSchedule;
        renderSchedule();
    }
});

const noteMessage = document.getElementById("noteMessage");
const noteForm = document.getElementById("noteForm");
const noteList = document.getElementById("noteList");
let notes = loadCollection(notesKey, noteMessage, "saved materials");

function renderNotes() {
    noteList.replaceChildren();

    if (notes.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.className = "empty-item";
        emptyMessage.textContent = "No notes or materials saved yet.";
        noteList.appendChild(emptyMessage);
        updateDashboardStats();
        return;
    }

    [...notes].reverse().forEach((note) => {
        const item = document.createElement("li");
        item.className = "list-item resource-item";

        const details = document.createElement("div");
        details.className = "item-details";
        const title = document.createElement("strong");
        title.textContent = note.title;
        const subject = document.createElement("span");
        subject.textContent = note.subject;
        const content = document.createElement("p");
        content.className = "note-content";
        content.textContent = note.content;
        details.append(title, subject, content);

        if (note.link) {
            const link = document.createElement("a");
            link.href = note.link;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Open study resource";
            details.appendChild(link);
        }

        const remove = createActionButton("Delete", "delete", note.id, `Delete: ${note.title}`);
        item.append(details, remove);
        noteList.appendChild(item);
    });

    updateDashboardStats();
}

noteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const linkValue = document.getElementById("noteLink").value.trim();
    let safeLink = "";

    if (linkValue) {
        try {
            const url = new URL(linkValue);
            if (url.protocol !== "http:" && url.protocol !== "https:") {
                noteMessage.textContent = "Resource links must use http or https.";
                return;
            }
            safeLink = url.href;
        } catch (error) {
            noteMessage.textContent = "Enter a valid resource link.";
            return;
        }
    }

    const nextNotes = [...notes, {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        title: document.getElementById("noteTitle").value.trim(),
        subject: document.getElementById("noteSubject").value.trim(),
        content: document.getElementById("noteContent").value.trim(),
        link: safeLink
    }];

    if (saveCollection(notesKey, nextNotes, noteMessage, "your materials")) {
        notes = nextNotes;
        noteForm.reset();
        renderNotes();
    }
});

noteList.addEventListener("click", (event) => {
    const button = event.target.closest('button[data-action="delete"]');
    if (!button) return;
    const nextNotes = notes.filter((note) => note.id !== button.dataset.id);
    if (saveCollection(notesKey, nextNotes, noteMessage, "your materials")) {
        notes = nextNotes;
        renderNotes();
    }
});

const assessmentMessage = document.getElementById("assessmentMessage");
const assessmentForm = document.getElementById("assessmentForm");
const assessmentDate = document.getElementById("assessmentDate");
const assessmentList = document.getElementById("assessmentList");
assessmentDate.min = localDateString();
let assessments = loadCollection(assessmentKey, assessmentMessage, "exams and assignments");

function renderAssessments() {
    assessmentList.replaceChildren();

    if (assessments.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.className = "empty-item";
        emptyMessage.textContent = "No exams or assignments added yet.";
        assessmentList.appendChild(emptyMessage);
        updateDashboardStats();
        return;
    }

    [...assessments]
        .sort((first, second) => first.date.localeCompare(second.date))
        .forEach((assessment) => {
            const item = document.createElement("li");
            item.className = assessment.completed ? "list-item completed" : "list-item";

            const details = document.createElement("div");
            details.className = "item-details";
            const title = document.createElement("strong");
            title.textContent = assessment.title;
            const metadata = document.createElement("span");
            metadata.textContent = `${assessment.type === "exam" ? "Exam" : "Assignment"} · ${assessment.subject} · Due ${formatDate(assessment.date)}`;
            details.append(title, metadata);

            const actions = document.createElement("div");
            actions.className = "item-actions";
            actions.append(
                createActionButton(
                    assessment.completed ? "Reopen" : "Mark done",
                    "toggle",
                    assessment.id,
                    `${assessment.completed ? "Reopen" : "Mark done"}: ${assessment.title}`
                ),
                createActionButton("Delete", "delete", assessment.id, `Delete: ${assessment.title}`)
            );
            item.append(details, actions);
            assessmentList.appendChild(item);
        });

    updateDashboardStats();
}

assessmentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const nextAssessments = [...assessments, {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        title: document.getElementById("assessmentTitle").value.trim(),
        type: document.getElementById("assessmentType").value,
        subject: document.getElementById("assessmentSubject").value.trim(),
        date: assessmentDate.value,
        completed: false
    }];

    if (saveCollection(assessmentKey, nextAssessments, assessmentMessage, "your deadlines")) {
        assessments = nextAssessments;
        assessmentForm.reset();
        assessmentDate.min = localDateString();
        renderAssessments();
    }
});

assessmentList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const current = assessments.find((assessment) => assessment.id === button.dataset.id);
    if (!current) return;

    const nextAssessments = button.dataset.action === "toggle"
        ? assessments.map((assessment) => assessment.id === current.id
            ? { ...assessment, completed: !assessment.completed }
            : assessment)
        : assessments.filter((assessment) => assessment.id !== current.id);

    if (saveCollection(assessmentKey, nextAssessments, assessmentMessage, "your deadlines")) {
        assessments = nextAssessments;
        renderAssessments();
    }
});

renderSchedule();
renderNotes();
renderAssessments();

const chatForm = document.getElementById("chatForm");
const chatBox = document.getElementById("chatBox");

function addChatMessage(sender, message, className) {
    const messageElement = document.createElement("div");
    messageElement.className = className;
    const heading = document.createElement("strong");
    heading.textContent = sender;
    const paragraph = document.createElement("p");
    paragraph.textContent = message;
    messageElement.append(heading, paragraph);
    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
}

chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const questionInput = document.getElementById("chatQuestion");
    const question = questionInput.value.trim();
    if (!question) return;

    addChatMessage("You", question, "user-message");
    questionInput.value = "";
    const askButton = chatForm.querySelector("button");
    askButton.disabled = true;
    askButton.textContent = "Thinking...";

    try {
        const response = await fetch("http://localhost:5001/api/ai/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                question,
                subject: document.getElementById("chatSubject").value
            })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to get an answer.");
        addChatMessage("AI Assistant", data.answer || "No answer received.", "bot-message");
    } catch (error) {
        addChatMessage(
            "AI Assistant",
            error.message === "Failed to fetch"
                ? "Unable to connect. Start the backend and try again."
                : error.message,
            "bot-message"
        );
    } finally {
        askButton.disabled = false;
        askButton.textContent = "Ask";
    }
});

document.getElementById("clearChat").addEventListener("click", () => {
    chatBox.replaceChildren();
    addChatMessage("AI Assistant", "Hi! What would you like to study today?", "bot-message");
});

const quizQuestionBanks = {
    Mathematics: [
        { question: "What is 7 × 8?", options: ["54", "56", "64"], answer: "56" },
        { question: "What is the square root of 81?", options: ["8", "9", "10"], answer: "9" },
        { question: "What is 15% of 200?", options: ["25", "30", "35"], answer: "30" },
        { question: "How many degrees are in a right angle?", options: ["45", "90", "180"], answer: "90" },
        { question: "Solve: 12 + 19.", options: ["29", "31", "32"], answer: "31" }
    ],
    Programming: [
        { question: "Which language runs natively in a web browser?", options: ["JavaScript", "C", "SQL"], answer: "JavaScript" },
        { question: "Which HTML element creates a hyperlink?", options: ["<link>", "<a>", "<href>"], answer: "<a>" },
        { question: "Which keyword declares a constant in JavaScript?", options: ["let", "var", "const"], answer: "const" },
        { question: "Which structure repeats code while a condition is true?", options: ["Loop", "Comment", "String"], answer: "Loop" },
        { question: "What does CSS primarily control?", options: ["Page styling", "Database storage", "Server routing"], answer: "Page styling" }
    ],
    Science: [
        { question: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter"], answer: "Mars" },
        { question: "What is the chemical symbol for water?", options: ["CO2", "O2", "H2O"], answer: "H2O" },
        { question: "Which gas do plants absorb from the atmosphere?", options: ["Oxygen", "Carbon dioxide", "Nitrogen"], answer: "Carbon dioxide" },
        { question: "What is the center of an atom called?", options: ["Nucleus", "Cell", "Core"], answer: "Nucleus" },
        { question: "At sea level, water boils at what temperature in Celsius?", options: ["90°C", "100°C", "110°C"], answer: "100°C" }
    ]
};

const quizForm = document.getElementById("quizForm");
const quizProgress = document.getElementById("quizProgress");
const quizQuestion = document.getElementById("quizQuestion");
const quizOptions = document.getElementById("quizOptions");
const quizFeedback = document.getElementById("quizFeedback");
const quizSubmit = document.getElementById("quizSubmit");
let quizQuestions = [];
let currentQuestion = 0;
let quizScore = 0;
let showingFeedback = false;

function renderQuestion() {
    const current = quizQuestions[currentQuestion];
    quizProgress.textContent = `Question ${currentQuestion + 1} of ${quizQuestions.length} · Score: ${quizScore}`;
    quizQuestion.textContent = current.question;
    quizFeedback.textContent = "";
    quizOptions.replaceChildren();

    current.options.forEach((option, index) => {
        const label = document.createElement("label");
        label.className = "quiz-option";
        const input = document.createElement("input");
        input.type = "radio";
        input.name = "quizAnswer";
        input.value = option;
        input.required = true;
        input.id = `quizAnswer${index}`;
        const text = document.createElement("span");
        text.textContent = option;
        label.append(input, text);
        quizOptions.appendChild(label);
    });

    quizSubmit.hidden = false;
    quizSubmit.textContent = "Check answer";
}

function startQuiz() {
    const subject = document.getElementById("quizSubject").value;
    quizQuestions = [...quizQuestionBanks[subject]]
        .sort(() => Math.random() - 0.5)
        .slice(0, 5);
    currentQuestion = 0;
    quizScore = 0;
    showingFeedback = false;
    document.getElementById("quizFeedback").textContent = "";
    renderQuestion();
}

document.getElementById("startQuiz").addEventListener("click", startQuiz);
document.getElementById("generateQuiz").addEventListener("click", startQuiz);

quizForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (quizQuestions.length === 0) {
        quizProgress.textContent = "Choose a subject and generate a test to begin.";
        return;
    }

    if (showingFeedback) {
        currentQuestion += 1;
        if (currentQuestion === quizQuestions.length) {
            quizProgress.textContent = `Test complete · Score: ${quizScore} / ${quizQuestions.length}`;
            quizQuestion.textContent = quizScore === quizQuestions.length
                ? "Perfect score! Great work."
                : "Nice effort. Review your answers and try again.";
            quizOptions.replaceChildren();
            quizFeedback.textContent = "";
            quizSubmit.hidden = true;
            return;
        }
        showingFeedback = false;
        renderQuestion();
        return;
    }

    const selected = quizForm.querySelector('input[name="quizAnswer"]:checked');
    if (!selected) {
        quizFeedback.textContent = "Choose an answer to continue.";
        return;
    }

    const correct = selected.value === quizQuestions[currentQuestion].answer;
    if (correct) quizScore += 1;
    quizFeedback.textContent = correct
        ? "Correct!"
        : `Not quite. The correct answer is ${quizQuestions[currentQuestion].answer}.`;
    quizProgress.textContent = `Question ${currentQuestion + 1} of ${quizQuestions.length} · Score: ${quizScore}`;
    quizOptions.querySelectorAll("input").forEach((input) => { input.disabled = true; });
    showingFeedback = true;
    quizSubmit.textContent = currentQuestion === quizQuestions.length - 1 ? "See results" : "Next question";
});