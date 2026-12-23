# Rungta International Skills University – HTML5 Code Explanation

A straightforward breakdown of everything included in the provided `index.html` file.

---

## 1. Document Setup (`<!DOCTYPE html>` & `<head>`)
* `<!DOCTYPE html>` tells the browser this is an HTML5 document.
* `<html lang="en">` wraps the entire page and sets the language to English.
* `<meta charset="UTF-8" />` supports standard characters and symbols (like `&copy;` and `&amp;`).
* `<meta name="viewport" content="width=device-width, initial-scale=1.0" />` sets the page width to match the device screen.
* `<title>Rungta International Skills University</title>` sets the text shown on the browser tab.

---

## 2. Header & Navigation (`#home`)
* `<header id="home">` marks the top section of the page.
* `<h1>` displays the main title: **Rungta International Skills University**.
* `<p><em>...</em></p>` displays the tagline in italics.
* `<nav aria-label="Main Navigation">` holds six internal links separated by `|`. Each link jumps directly to a section on the same page using its `id` (`#home`, `#courses`, `#faculty`, `#gallery`, `#register`, `#media`).
* `<hr />` draws a horizontal dividing line between sections.

---

## 3. Main Content (`<main>`)
All five content sections sit inside `<main>`:

### A. Courses Offered (`#courses`)
* Uses an **unordered list (`<ul>`)** with bullet points for the three B.Tech programs (Computer Science & Engineering, AI & ML, Electronics & Communication Engineering).
* Uses an **ordered list (`<ol>`)** with numbers for the three admission steps in sequence.

### B. Faculty Information (`#faculty`)
* Uses a `<table>` with `border="1"`, `cellpadding="8"`, and `cellspacing="0"` to display rows and cells with visible borders and spacing.
* `<caption>` gives the table its title (*Department Faculty Directory*).
* `<thead>` defines the four column headers: **Name**, **Department**, **Designation**, and **Email**.
* `<tbody>` holds the data for three faculty members (Dr. Ananya Verma, Prof. Rohan Kulkarni, Dr. Meera Nair).
* Each email uses `<a href="mailto:...">` so clicking it opens the user's email app with that address pre-filled.

### C. Campus Gallery (`#gallery`)
* Contains three `<figure>` blocks, each pairing an `<img>` with a `<figcaption>` label underneath (*Main Academic Block*, *Computer Science & AI Lab*, *Central Library*).
* Each `<img>` has a `src` URL pointing to an external `.webp` image, `alt` text (shown if the image doesn't load and read by screen readers), and fixed dimensions of `width="320"` by `height="180"`.

### D. Student Registration Form (`#register`)
* `<form action="#" method="post">` creates the form container.
* `<fieldset>` draws a box around the form inputs, and `<legend>` puts the title *Personal & Academic Details* on that box.
* **Inputs included:**
  * **Full Name:** `<input type="text">` (mandatory via `required`, has `placeholder` text).
  * **Email Address:** `<input type="email">` (mandatory, checks for email format).
  * **Date of Birth:** `<input type="date">` (mandatory, opens a date picker).
  * **Gender:** Three `<input type="radio">` buttons sharing `name="gender"` so only one can be selected (mandatory).
  * **Select Course:** `<select>` dropdown menu with three `<option>` choices plus a blank default option (mandatory).
  * **Interests:** Three `<input type="checkbox">` options sharing `name="interests"` so multiple can be checked at once (optional).
  * **Address:** `<textarea>` with 3 rows and 40 columns for multi-line text (optional).
* **Labels (`<label for="...">`)** are connected to each input's matching `id` so clicking the label focuses/selects that input.
* **Buttons:** `<button type="submit">` submits the form, and `<button type="reset">` clears all entered values.

### E. Campus Introduction Video (`#media`)
* Uses `<video width="400" controls poster="...">` to create a 400px-wide video player with built-in play/pause/volume controls and a preview thumbnail image (`poster`).
* `<source src="..." type="video/mp4" />` specifies the video file source and format.
* The text inside the `<video>` tag (`Your browser does not support the HTML5 video tag.`) only appears if the browser cannot render HTML5 video.
* `<p><small>...</small></p>` displays a small note underneath with `<code>campus-tour.mp4</code>` styled in monospace text.

---

## 4. Footer (`<footer>`)
* Displays the copyright line using the `&copy;` HTML entity for the © symbol.
* Includes a `<a href="#home">Back to Top</a>` link that scrolls back up to the `<header id="home">` element.
