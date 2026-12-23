const questions = [
  {
    question: "Which tag is used to create a hyperlink in HTML?",
    options: ["<link>", "<a>", "<href>", "<url>"],
    answer: 1
  },
  {
    question: "Which CSS property creates space inside an element's border?",
    options: ["margin", "padding", "gap", "spacing"],
    answer: 1
  },
  {
    question: "Which keyword declares a block-scoped variable that can be reassigned?",
    options: ["var", "const", "let", "static"],
    answer: 2
  },
  {
    question: "Which method converts a JSON string into a JavaScript object?",
    options: ["JSON.stringify()", "JSON.parse()", "JSON.convert()", "JSON.object()"],
    answer: 1
  }
];

let currentIndex = 0;
const userAnswers = new Array(questions.length).fill(null);

const progressEl = document.getElementById("progress");
const questionTextEl = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const errorMsg = document.getElementById("error-msg");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const submitBtn = document.getElementById("submit-btn");
const quizForm = document.getElementById("quiz-form");
const resultBox = document.getElementById("result-box");
const scoreText = document.getElementById("score-text");
const highScoreEl = document.getElementById("high-score");
const restartBtn = document.getElementById("restart-btn");

function loadHighScore() {
  const saved = localStorage.getItem("quizHighScore");
  highScoreEl.textContent = saved ? saved : "0";
}

function renderQuestion() {
  const current = questions[currentIndex];
  progressEl.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
  questionTextEl.textContent = current.question;
  optionsContainer.innerHTML = "";
  errorMsg.textContent = "";

  for (let i = 0; i < current.options.length; i++) {
    const label = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "option";
    radio.value = i;

    if (userAnswers[currentIndex] === i) {
      radio.checked = true;
    }

    radio.addEventListener("change", () => {
      userAnswers[currentIndex] = i;
      errorMsg.textContent = "";
    });

    label.appendChild(radio);
    label.appendChild(document.createTextNode(" " + current.options[i]));
    optionsContainer.appendChild(label);
    optionsContainer.appendChild(document.createElement("br"));
  }

  prevBtn.disabled = currentIndex === 0;
  const isLast = currentIndex === questions.length - 1;
  nextBtn.hidden = isLast;
  submitBtn.hidden = !isLast;
}

prevBtn.addEventListener("click", () => {
  if (currentIndex > 0) {
    currentIndex--;
    renderQuestion();
  }
});

nextBtn.addEventListener("click", () => {
  if (userAnswers[currentIndex] === null) {
    errorMsg.textContent = "Please select an option before proceeding.";
    return;
  }
  currentIndex++;
  renderQuestion();
});

quizForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (userAnswers[currentIndex] === null) {
    errorMsg.textContent = "Please select an option before submitting.";
    return;
  }

  let score = 0;
  for (let i = 0; i < questions.length; i++) {
    if (userAnswers[i] === questions[i].answer) {
      score++;
    }
  }

  const prevHigh = Number(localStorage.getItem("quizHighScore") || 0);
  if (score > prevHigh) {
    localStorage.setItem("quizHighScore", String(score));
  }

  loadHighScore();
  quizForm.hidden = true;
  resultBox.hidden = false;
  scoreText.textContent = `You scored ${score} out of ${questions.length}.`;
});

restartBtn.addEventListener("click", () => {
  currentIndex = 0;
  userAnswers.fill(null);
  quizForm.hidden = false;
  resultBox.hidden = true;
  renderQuestion();
});

loadHighScore();
renderQuestion();