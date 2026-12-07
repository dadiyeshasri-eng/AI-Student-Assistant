const express = require("express");
const router = express.Router();

router.post("/ask", (req, res) => {
    const { question, subject } = req.body;

    if (!question || !subject) {
        return res.status(400).json({ message: "Please enter a question and select a subject." });
    }

    const answers = {
        Mathematics: "Mathematics is the study of numbers, shapes, patterns and calculations. Let's understand your question step by step!",
        "Artificial Intelligence": "Artificial Intelligence (AI) is a branch of computer science that enables machines to perform tasks that normally require human intelligence, such as learning and problem-solving.",
        Programming: "Programming is the process of writing instructions for a computer using programming languages such as Python, Java and JavaScript.",
        Chemistry: "Chemistry is the branch of science that studies matter, its properties, composition and changes.",
        Physics: "Physics is the branch of science that studies matter, energy, motion and the forces of nature.",
        General: "That's a good question! Demo Mode is active. This version provides sample explanations rather than generating answers to every question."
    };

    const answer = answers[subject] || answers.General;
    res.json({ success: true, mode: "Demo", answer: answer + "\n\nYour question: " + question });
});

module.exports = router;
