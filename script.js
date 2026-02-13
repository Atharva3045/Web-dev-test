const TIME_PER_QUESTION = 10;
const HIGH_SCORE_PERCENT = 80;

const questions = [
    {
        question: "What does HTML stand for?",
        options: [
            "Hyper Text Markup Language",
            "High Tech Modern Language",
            "Hyper Tool Multi Language",
            "Home Text Markup Language"
        ],
        answer: 0
    },
    {
        question: "What does CSS stand for?",
        options: [
            "Creative Style Sheets",
            "Computer Style Sheets",
            "Color Style Sheets",
            "Cascading Style Sheets"
        ],
        answer: 3
    },
    {
        question: "Which HTML tag is used to create a form?",
        options: ["<form>", "<input>", "<div>", "<section>"],
        answer: 0
    },
    {
        question: "Which HTML attribute is used for image source?",
        options: ["src", "href", "alt", "link"],
        answer: 0
    },
    {
        question: "What does JavaScript mainly do on a web page?",
        options: ["Adds styling", "Adds interactivity", "Stores database", "Creates server"],
        answer: 1
    }
];

const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultsScreen = document.getElementById("results-screen");

const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const nextBtn = document.getElementById("next-btn");

const timeText = document.getElementById("time-text");
const questionCountText = document.getElementById("question-count");
const progressFill = document.getElementById("progress-fill");
const scoreText = document.getElementById("live-score");

const questionText = document.getElementById("question-text");
const optionsForm = document.getElementById("options-form");
const feedbackText = document.getElementById("feedback");

const resultTitle = document.getElementById("result-title");
const resultScore = document.getElementById("result-score");
const correctBar = document.getElementById("correct-bar");
const wrongBar = document.getElementById("wrong-bar");
const correctCount = document.getElementById("correct-count");
const wrongCount = document.getElementById("wrong-count");
const celebration = document.getElementById("celebration");
const confettiArea = document.getElementById("confetti-area");

let currentQuestionIndex = 0;
let score = 0;
let selectedOptionIndex = null;
let timeLeft = TIME_PER_QUESTION;
let timerId = null;
let questionLocked = false;

startBtn.addEventListener("click", startQuiz);
restartBtn.addEventListener("click", startQuiz);
nextBtn.addEventListener("click", () => submitAnswer(false));

function showOnlyScreen(screen) {
    startScreen.classList.remove("active");
    quizScreen.classList.remove("active");
    resultsScreen.classList.remove("active");
    screen.classList.add("active");
}

function startQuiz() {
    clearTimer();
    clearConfetti();

    currentQuestionIndex = 0;
    score = 0;
    selectedOptionIndex = null;
    timeLeft = TIME_PER_QUESTION;
    questionLocked = false;

    showOnlyScreen(quizScreen);
    renderQuestion();
}

function renderQuestion() {
    const current = questions[currentQuestionIndex];
    if (!current) {
        showResults();
        return;
    }

    selectedOptionIndex = null;
    timeLeft = TIME_PER_QUESTION;
    questionLocked = false;

    questionText.textContent = current.question;
    optionsForm.innerHTML = "";
    feedbackText.textContent = "";
    feedbackText.className = "feedback";
    nextBtn.disabled = true;

    for (let i = 0; i < current.options.length; i += 1) {
        const optionText = current.options[i];
        const label = document.createElement("label");
        label.className = "option-label";

        const input = document.createElement("input");
        input.type = "radio";
        input.name = "quiz-option";
        input.value = String(i);

        input.addEventListener("change", () => {
            if (questionLocked) {
                return;
            }
            selectedOptionIndex = i;
            nextBtn.disabled = false;
            highlightSelectedOption();
        });

        label.appendChild(input);
        label.appendChild(document.createTextNode(optionText));
        optionsForm.appendChild(label);
    }

    updateTopPanel(false);
    updateTimerText();
    startTimer();
}

function highlightSelectedOption() {
    const labels = optionsForm.querySelectorAll(".option-label");

    labels.forEach((label) => {
        const input = label.querySelector("input");
        label.classList.toggle("selected", Boolean(input && input.checked));
    });
}

function startTimer() {
    clearTimer();

    timerId = window.setInterval(() => {
        timeLeft -= 1;
        updateTimerText();

        if (timeLeft <= 0) {
            submitAnswer(true);
        }
    }, 1000);
}

function clearTimer() {
    if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
    }
}

function updateTimerText() {
    const safeTime = Math.max(timeLeft, 0);
    const minutes = Math.floor(safeTime / 60);
    const seconds = safeTime % 60;
    timeText.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function submitAnswer(fromTimeout) {
    if (questionLocked) {
        return;
    }

    questionLocked = true;
    clearTimer();

    const current = questions[currentQuestionIndex];
    const isCorrect = selectedOptionIndex === current.answer;

    if (isCorrect) {
        score += 1;
    }

    markAnswerColors(current.answer, selectedOptionIndex);

    if (fromTimeout) {
        feedbackText.textContent = `Time is up. Correct answer: ${current.options[current.answer]}`;
        feedbackText.className = "feedback wrong";
    } else if (isCorrect) {
        feedbackText.textContent = "Correct answer.";
        feedbackText.className = "feedback correct";
    } else {
        feedbackText.textContent = `Wrong answer. Correct answer: ${current.options[current.answer]}`;
        feedbackText.className = "feedback wrong";
    }

    updateTopPanel(true);

    window.setTimeout(() => {
        goToNextQuestion();
    }, 900);
}

function goToNextQuestion() {
    const lastQuestion = currentQuestionIndex === questions.length - 1;
    if (lastQuestion) {
        showResults();
        return;
    }

    currentQuestionIndex += 1;
    renderQuestion();
}

function markAnswerColors(correctIndex, selectedIndex) {
    const labels = optionsForm.querySelectorAll(".option-label");

    labels.forEach((label, index) => {
        const input = label.querySelector("input");
        if (input) {
            input.disabled = true;
        }

        label.classList.add("disabled");
        if (index === correctIndex) {
            label.classList.add("correct");
        } else if (index === selectedIndex && selectedIndex !== correctIndex) {
            label.classList.add("wrong");
        }
    });

    nextBtn.disabled = true;
}

function updateTopPanel(answeredCurrentQuestion) {
    const total = questions.length;
    const questionNumber = currentQuestionIndex + 1;
    const answeredCount = answeredCurrentQuestion ? questionNumber : currentQuestionIndex;

    questionCountText.textContent = `Question ${questionNumber}/${total}`;
    scoreText.textContent = `Score: ${score}/${answeredCount}`;

    const progressPercent = answeredCurrentQuestion
        ? (questionNumber / total) * 100
        : (currentQuestionIndex / total) * 100;

    progressFill.style.width = `${Math.round(progressPercent)}%`;
}

function showResults() {
    showOnlyScreen(resultsScreen);

    const total = questions.length;
    const wrong = total - score;
    const percent = Math.round((score / total) * 100);

    resultTitle.textContent = percent >= HIGH_SCORE_PERCENT ? "Great Job" : "Quiz Complete";
    resultScore.textContent = `${score}/${total} correct, ${percent}%`;

    correctBar.style.width = `${percent}%`;
    wrongBar.style.width = `${100 - percent}%`;
    correctCount.textContent = String(score);
    wrongCount.textContent = String(wrong);

    if (percent >= HIGH_SCORE_PERCENT) {
        celebration.classList.remove("hidden");
        makeConfetti();
    } else {
        celebration.classList.add("hidden");
        clearConfetti();
    }
}

function makeConfetti() {
    clearConfetti();

    const shades = ["#000000", "#333333", "#666666", "#999999", "#dddddd"];

    for (let i = 0; i < 24; i += 1) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.backgroundColor = shades[i % shades.length];
        piece.style.animationDuration = `${1.6 + Math.random() * 1.5}s`;
        piece.style.animationDelay = `${Math.random() * 0.6}s`;
        confettiArea.appendChild(piece);
    }
}

function clearConfetti() {
    confettiArea.innerHTML = "";
}

showOnlyScreen(startScreen);
