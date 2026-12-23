# 🧠 Web Technology Quiz

A dependency-free, single-page quiz app built with vanilla **HTML**, **CSS** and **JavaScript**.  
It walks the user through four multiple-choice web-technology questions, validates each answer before moving on, and persists the best score in the browser with `localStorage`.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](#)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](#)
[![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen?style=flat-square)](#)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](#-license)

---

## 📖 Table of Contents

- [Demo](#-demo)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [How It Works](#-how-it-works)
- [Question Bank](#-question-bank)
- [Function Reference](#-function-reference)
- [State Model](#-state-model)
- [Scoring & Persistence](#-scoring--persistence)
- [Validation Rules](#-validation-rules)
- [Customization](#-customization)
- [Deployment](#-deployment)
- [Testing Checklist](#-testing-checklist)
- [Known Limitations](#-known-limitations)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎬 Demo

> Add a screenshot or GIF here:
>
> ```md
> ![Quiz screenshot](docs/screenshot.png)
> ```

**Try it locally:** open `index.html` in any modern browser — no build step, no server required.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🧩 One question at a time | Clean focus with a `Question X of N` progress indicator |
| ⬅️➡️ Previous / Next navigation | Previous is disabled on the first question |
| 💾 Answer persistence | Returning to a question restores your previous selection |
| ✅ Input validation | You cannot advance or submit without selecting an option |
| 🏁 Smart button switching | **Next** hides and **Submit** appears on the final question |
| 🧮 Score calculation | Compares every stored answer against the correct index |
| 🏆 High score tracking | Best score is saved across reloads via `localStorage` |
| 🔄 Restart without reload | Resets all state and returns to question 1 instantly |
| 📦 Zero dependencies | No frameworks, no bundler, no `node_modules` |

---

## 🛠 Tech Stack

| Layer | Choice |
|---|---|
| Markup | HTML5 |
| Logic | Vanilla JavaScript (ES6) |
| Styling | Inline (currently minimal) |
| Persistence | `window.localStorage` |
| Build | None |

---

## 📁 Project Structure

```
web-tech-quiz/
├── index.html      # Markup: quiz form, question container, result box
├── script.js       # Logic: question data, state, rendering, validation, scoring
├── README.md       # This file
└── LICENSE         # (optional) MIT license
```

`script.js` is loaded at the **end of `<body>`**, so all DOM elements exist before it executes — no `DOMContentLoaded` wrapper is needed.

---

## 🚀 Getting Started

### Option 1 — Clone and open

```bash
git clone https://github.com/<your-username>/web-tech-quiz.git
cd web-tech-quiz
# macOS
open index.html
# Windows
start index.html
# Linux
xdg-open index.html
```

### Option 2 — Serve locally

```bash
# Python 3
python -m http.server 8000

# or Node.js
npx serve .
```

Then visit `http://localhost:8000`.

---

## 🔍 How It Works

```mermaid
flowchart TD
    A[Page load] --> B[loadHighScore]
    A --> C[renderQuestion]
    C --> D{Question i}
    D -->|select radio| E[Store answer in userAnswers]
    E --> D
    D -->|Next| F{Answered?}
    F -->|No| G[Show error message]
    G --> D
    F -->|Yes| H[i + 1, re-render]
    H --> D
    D -->|Previous| I[i - 1, re-render]
    I --> D
    D -->|Last question: Submit| J{Answered?}
    J -->|No| G
    J -->|Yes| K[Compute score]
    K --> L[Update high score]
    L --> M[Show result box]
    M -->|Restart| N[Reset state]
    N --> C
```

### Why every question is guaranteed to be answered

`next-btn` refuses to advance unless the current question has an answer, and `submit-btn` refuses to submit unless the last question has an answer. Reaching the last question therefore implies questions `0 … n-2` are answered, and the final check covers question `n-1`. No separate "all answered" loop is needed.

---

## 📚 Question Bank

Each entry in `questions` follows this schema:

```js
{
  question: string,     // prompt shown in #question-text
  options:  string[],   // answer choices rendered as radio buttons
  answer:   number      // 0-based index of the correct option
}
```

| # | Question | Options | Correct |
|---|---|---|---|
| 1 | Which tag is used to create a hyperlink in HTML? | ``<link>``, ``<a>``, ``<href>``, ``<url>`` | ``<a>`` (index 1) |
| 2 | Which CSS property creates space inside an element's border? | `margin`, `padding`, `gap`, `spacing` | `padding` (index 1) |
| 3 | Which keyword declares a block-scoped variable that can be reassigned? | `var`, `const`, `let`, `static` | `let` (index 2) |
| 4 | Which method converts a JSON string into a JavaScript object? | `JSON.stringify()`, `JSON.parse()`, `JSON.convert()`, `JSON.object()` | `JSON.parse()` (index 1) |

---

## 🔧 Function Reference

### `loadHighScore()`

Reads `localStorage.getItem("quizHighScore")` and writes it to `#high-score`, falling back to `"0"` when nothing is stored.  
Called on initial load and after every submission.

### `renderQuestion()`

The core, **idempotent** rendering routine. Called on load, on every navigation, and on restart.

1. Updates `#progress` → `Question {currentIndex + 1} of {questions.length}`
2. Sets `#question-text` to the current prompt
3. Clears `#options-container` and `#error-msg`
4. For each option index `i`:
   - Creates `<label><input type="radio" name="option" value="{i}"> text</label>`
   - Restores `checked` if `userAnswers[currentIndex] === i`
   - Attaches a `change` listener that stores the answer and clears the error
   - Appends a `<br>` after the label
5. Sets `prevBtn.disabled = (currentIndex === 0)`
6. Toggles `nextBtn.hidden` / `submitBtn.hidden` based on whether this is the last question

> **Radio group:** all inputs share `name="option"`, making them mutually exclusive. Because the container is cleared on each render, only the current question's inputs exist in the DOM at any time — so listeners never leak.

---

## 🗃 State Model

| Variable | Type | Initial | Meaning |
|---|---|---|---|
| `currentIndex` | `number` | `0` | Index of the displayed question |
| `userAnswers` | `(number \| null)[]` | `[null, null, null, null]` | Selected option index per question |

Both are file-scope variables in `script.js` and persist for the lifetime of the page.

---

## 🏆 Scoring & Persistence

### Scoring (on form submit)

```js
let score = 0;
for (let i = 0; i < questions.length; i++) {
  if (userAnswers[i] === questions[i].answer) score++;
}
```

A simple count of questions where the stored answer matches the correct index.

### High score update

```js
const prevHigh = Number(localStorage.getItem("quizHighScore") || 0);
if (score > prevHigh) {
  localStorage.setItem("quizHighScore", String(score));
}
loadHighScore();
```

- The high score is only overwritten when the new score is **strictly greater**.
- Ties do not modify storage.
- Storage is per-origin and per-browser; it survives reloads but not clearing site data or switching browsers/profiles.

### Reset the high score

```js
localStorage.removeItem("quizHighScore");
location.reload();
```

---

## ⚠️ Validation Rules

| Situation | Behavior |
|---|---|
| **Next** with no option selected | `#error-msg` → *"Please select an option before proceeding."*; navigation blocked |
| **Submit** with no option selected | `#error-msg` → *"Please select an option before submitting."*; submission blocked |
| Select an option after an error | Error message cleared |
| Navigate to another question | Error message cleared by `renderQuestion()` |
| `localStorage` empty | High score displays `0` |
| `localStorage` populated | Stored value displayed verbatim |

All error text is injected via `textContent` — no HTML injection risk.

---

## 🎨 Customization

### Add a question

Append an object to the `questions` array in `script.js`:

```js
{
  question: "Which HTTP status code means 'Not Found'?",
  options: ["200", "301", "404", "500"],
  answer: 2
}
```

Nothing else changes — `userAnswers` is sized from `questions.length`, and the progress counter, navigation, and scoring all derive from the array.

### Add an option to an existing question

Add a string to that question's `options` array, then re-check that `answer` still points at the correct index (indices are positional — inserting *before* the correct answer requires updating `answer`).

### Style the quiz

Add a `<style>` block or external stylesheet to `index.html`. Suggested hooks:

| Selector | Target |
|---|---|
| `#quiz-form` | Overall quiz card layout |
| `#options-container label` | Radio spacing and hover states |
| `#error-msg` | Error emphasis |
| `#result-box` | Result card layout |
| `button:disabled` | Previous button disabled state |

### Persist progress across reloads

Write a second key (e.g. `quizProgress`) inside the radio `change` handler, then restore `currentIndex` and `userAnswers` before the initial `renderQuestion()` call.

---

## 🌐 Deployment

This is a fully static site, so any static host works.

### GitHub Pages (recommended)

1. Push the repo to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)` → **Save**.
5. Your quiz is live at `https://<your-username>.github.io/web-tech-quiz/`.

### Other options

- **Netlify** — drag the folder into the dashboard, or connect the repo (no build command, publish directory `.`).
- **Vercel** — import the repo, framework preset **Other**, output directory `.`.
- **Cloudflare Pages** — connect the repo, no build command, output directory `/`.

---

## 🧪 Testing Checklist

| # | Scenario | Expected |
|---|---|---|
| 1 | Load page fresh | "Question 1 of 4", 4 radios, Previous disabled, Next visible, Submit hidden, high score `0` |
| 2 | Click **Next** without selecting | Red error, still on question 1 |
| 3 | Select an option | Error clears |
| 4 | Click **Next** | Advances to question 2, progress updates |
| 5 | Click **Previous** | Returns to question 1 with the earlier selection still checked |
| 6 | Reach question 4 | Next hidden, Submit visible |
| 7 | Submit with no answer on Q4 | "Please select an option before submitting." |
| 8 | Answer all correctly, submit | "You scored 4 out of 4.", form hidden, result box shown |
| 9 | Reload page | High score still shows `4` |
| 10 | Restart, answer all incorrectly, submit | Score `0 of 4`; high score remains `4` |
| 11 | Restart after a completed quiz | Form visible, result hidden, question 1, no radios checked |
| 12 | Score equal to current high score | High score unchanged |
| 13 | Clear `localStorage`, reload | High score displays `0` |

---

## 🚧 Known Limitations

- **Accessibility** — uses `<h2>` + a bare `<div>` of radios rather than `<fieldset>`/`<legend>`. The error message has no `aria-live`, and focus is not moved to the new question on navigation.
- **Unguarded `localStorage`** — `getItem`/`setItem` can throw in some privacy modes or when storage is blocked; there is no `try/catch`.
- **Implicit form submission** — `submit-btn` remains a submit button inside the form. Radios generally don't trigger implicit submission, but adding a text input later would expose this.
- **High score is a raw count, not a percentage** — if questions are added later, old stored scores become incomparable.
- **Minimal styling** — beyond the red error text, layout relies on browser defaults.
- **Single radio group** — `name="option"` is global; this is safe only because one question renders at a time.

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "feat: add my feature"`
4. Push the branch: `git push origin feature/my-feature`
5. Open a Pull Request

Please keep the project **dependency-free** and match the existing code style (2-space indentation, `const`/`let`, `textContent` over `innerHTML` for user-facing text).

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.

```
MIT License

Copyright (c) 2025 <your-name>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```