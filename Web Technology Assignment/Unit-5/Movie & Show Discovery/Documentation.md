# 🎬 Movie & Show Discovery

A dependency-free, single-page search app built with vanilla **HTML** and **JavaScript**.  
It queries the public [TVmaze API](https://www.tvmaze.com/api) for TV shows, renders them as cards, and lets you narrow the results by genre using a dynamically populated filter.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](#)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](#)
[![TVmaze API](https://img.shields.io/badge/API-TVmaze-3B7DDD?style=flat-square)](#-api-reference)
[![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen?style=flat-square)](#)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](#-license)

---

## 📖 Table of Contents

- [Demo](#-demo)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [How It Works](#-how-it-works)
- [Element Reference](#-element-reference)
- [Function Reference](#-function-reference)
- [State & Data Model](#-state--data-model)
- [Genre Filtering](#-genre-filtering)
- [Error Handling & Status Messages](#-error-handling--status-messages)
- [Security Notes](#-security-notes)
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
> ![Discovery app screenshot](docs/screenshot.png)
> ```

**Try it locally:** open `index.html` in any modern browser — no build step, no server required.  
The app automatically loads results for **"avengers"** on first paint.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔎 Title search | Submits a query to the TVmaze search endpoint |
| 🃏 Card rendering | Each show renders as an `<article>` with title, genres, rating and summary |
| 🏷 Dynamic genre filter | Genre `<option>`s are derived from the current result set — no hard-coded list |
| 🎯 Client-side filtering | Filtering re-renders from an in-memory cache; **no second network request** |
| 🧼 HTML sanitising | TVmaze summaries contain `<p>` markup and are stripped before display |
| 📡 Loading state | `#status-msg` shows "Loading..." while the request is in flight |
| 🚫 Graceful errors | HTTP failures surface as a readable message instead of a silent failure |
| 🪶 Zero dependencies | No frameworks, no bundler, no `node_modules` |

---

## 🛠 Tech Stack

| Layer | Choice |
|---|---|
| Markup | HTML5 |
| Logic | Vanilla JavaScript (ES6, `async`/`await`, `fetch`) |
| Styling | None (browser defaults) |
| Data source | [TVmaze API](https://www.tvmaze.com/api) — free, keyless, CORS-enabled |
| Persistence | None (in-memory `cachedShows`) |
| Build | None |

---

## 📁 Project Structure

```
movie-show-discovery/
├── index.html      # Markup: search form, genre filter, status line, results container
├── app.js          # Logic: fetching, genre extraction, rendering, filtering
├── README.md       # This file
└── LICENSE         # (optional) MIT license
```

`app.js` is loaded at the **end of `<body>`**, so every referenced element already exists — no `DOMContentLoaded` wrapper is required.

---

## 🚀 Getting Started

### Option 1 — Clone and open

```bash
git clone https://github.com/<your-username>/movie-show-discovery.git
cd movie-show-discovery
# macOS
open index.html
# Windows
start index.html
# Linux
xdg-open index.html
```

### Option 2 — Serve locally (recommended)

```bash
# Python 3
python -m http.server 8000

# or Node.js
npx serve .
```

Then visit `http://localhost:8000`.

> **Why serve?** `fetch` works from `file://` in most browsers, but some configurations block cross-origin requests from `file://`. A local server avoids that class of problem entirely.

---

## 🔌 API Reference

### Endpoint used

```
GET https://api.tvmaze.com/search/shows?q={query}
```

| Property | Value |
|---|---|
| Authentication | None (public endpoint) |
| CORS | Enabled |
| Rate limit | ~20 requests per 10 seconds per IP (TVmaze policy) |
| Response shape | `Array<{ score: number, show: Show }>` |

### Query encoding

The query is always passed through `encodeURIComponent()` so spaces, ampersands and non-ASCII characters are safe:

```js
const url = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`;
```

### Fields consumed from each `show` object

| Field | Type | Usage | Fallback |
|---|---|---|---|
| `name` | `string` | Card title (`<h3>`) | — (assumed present) |
| `genres` | `string[]` | Meta line + genre filter options | `"None"` in meta line |
| `rating.average` | `number \| null` | Meta line | `"N/A"` |
| `summary` | `string \| null` | Card body; HTML tags stripped | `"No description available."` |

`show.rating` can be `null`, so the access is guarded: `show.rating && show.rating.average ? … : "N/A"`.

---

## 🔍 How It Works

```mermaid
flowchart TD
    A[Page load] --> B["fetchShows('avengers')"]
    B --> C["statusMsg = 'Loading...'<br/>results.innerHTML = ''"]
    C --> D[fetch TVmaze search endpoint]
    D --> E{response.ok?}
    E -->|No| F["throw Error('HTTP Error: status')"]
    E -->|Yes| G[response.json]
    G --> H["cachedShows = data.map(item => item.show)"]
    H --> I[populateGenreFilter]
    H --> J[renderShows]
    I --> K["statusMsg = 'Found N result(s).'<br/>or 'No matching titles found.'"]
    F --> L["statusMsg = 'Failed to load data: ...'"]
    J --> M[User interacts]
    M -->|Submit form| B
    M -->|Change genre filter| N{value === 'all'?}
    N -->|Yes| J
    N -->|No| O[filter cachedShows by genre] --> J
```

### Request lifecycle

1. **Search submitted** → `preventDefault()` → query trimmed.
2. **Empty query ignored** — the browser's `required` attribute blocks it first, and the JS `if (query)` guard is a second layer.
3. `fetchShows()` immediately clears the previous cards and shows *"Loading..."*.
4. On success, the response array is **normalised**: each `{ score, show }` wrapper is discarded, leaving a flat array of `show` objects in `cachedShows`.
5. The genre filter is rebuilt from scratch, then the cards are rendered.
6. On failure, the error message is written to `#status-msg` and the results area stays empty.

### Why filtering needs no network call

`cachedShows` holds the full result set for the most recent query. The genre `<select>` change handler filters that array in memory and calls `renderShows()` again. This keeps filtering instant and avoids burning the API rate limit.

---

## 🏷 Element Reference

| ID | Element | Purpose |
|---|---|---|
| `search-form` | `<form>` | Wraps the search input, filter and submit button; `submit` is intercepted |
| `search-input` | `<input type="text" required>` | Query text; `required` gives free native validation |
| `genre-filter` | `<select>` | Genre dropdown; starts with a single `All Genres` option |
| `status-msg` | `<p>` | Loading / result count / empty / error messages |
| `results` | `<div>` | Container for the rendered cards and `<hr>` separators |

### DOM structure produced per result

```html
<article>
  <h3>{show.name}</h3>
  <p>Genres: {genres.join(", ") || "None"} | Rating: {rating || "N/A"}</p>
  <p>{summary with HTML tags stripped, or "No description available."}</p>
</article>
<hr>
```

The `<hr>` is appended as a **sibling** of the `<article>` (a direct child of `#results`), not inside the card.

---

## 🔧 Function Reference

### `fetchShows(query)`

`async` — orchestrates the whole request cycle.

| Step | Detail |
|---|---|
| 1 | `statusMsg.textContent = "Loading..."` |
| 2 | `resultsContainer.innerHTML = ""` (clears stale cards) |
| 3 | Builds the URL with `encodeURIComponent(query)` |
| 4 | `await fetch(url)` |
| 5 | `if (!response.ok) throw new Error(\`HTTP Error: ${response.status}\`)` |
| 6 | `const data = await response.json()` |
| 7 | `cachedShows = data.map((item) => item.show)` — unwraps the `{ score, show }` envelope |
| 8 | `populateGenreFilter(cachedShows)` |
| 9 | `renderShows(cachedShows)` |
| 10 | Sets status to `Found N result(s).` or `No matching titles found.` |
| — | `catch` → `statusMsg.textContent = \`Failed to load data: ${error.message}\`` |

**Error surface:** network failures, non-2xx responses, and JSON parse errors all land in the same `catch` block. The message text differs (`Failed to fetch` vs `HTTP Error: 500`), but the handling is identical.

### `populateGenreFilter(shows)`

Builds the genre dropdown from the current result set.

```js
const genres = new Set();
shows.forEach((show) => show.genres.forEach((g) => genres.add(g)));

genreFilter.innerHTML = '<option value="all">All Genres</option>';
genres.forEach((genre) => {
  const opt = document.createElement("option");
  opt.value = genre;
  opt.textContent = genre;
  genreFilter.appendChild(opt);
});
```

| Property | Behavior |
|---|---|
| Deduplication | `Set` guarantees each genre appears once |
| Ordering | **Insertion order** — genres appear as first encountered in the result array, *not* alphabetically |
| Reset | `innerHTML = …` clears prior options and resets the selected value to `"all"` |
| Empty results | Only the `All Genres` option remains |
| Genres on a show with none | Such a show contributes no options, but is still rendered |

### `renderShows(shows)`

Renders an array of `show` objects into `#results`.

```js
function renderShows(shows) {
  resultsContainer.innerHTML = "";

  shows.forEach((show) => {
    const card = document.createElement("article");
    const title = document.createElement("h3");
    title.textContent = show.name;

    const meta = document.createElement("p");
    const rating = show.rating && show.rating.average ? show.rating.average : "N/A";
    meta.textContent = `Genres: ${show.genres.join(", ") || "None"} | Rating: ${rating}`;

    const summary = document.createElement("p");
    const cleanText = show.summary
      ? show.summary.replace(/<[^>]*>/g, "")
      : "No description available.";
    summary.textContent = cleanText;

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(summary);
    resultsContainer.appendChild(card);
    resultsContainer.appendChild(document.createElement("hr"));
  });
}
```

| Concern | Implementation |
|---|---|
| Idempotence | Starts with `innerHTML = ""`, so repeated calls never duplicate cards |
| Tag stripping | `/<[^>]*>/g` removes HTML markup from `summary` |
| Injection safety | All user-facing strings go through `textContent`, never `innerHTML` |
| Missing summary | Falls back to `"No description available."` |
| Missing genres | `join(", ")` on an empty array yields `""`, so the `|| "None"` fallback kicks in |
| Empty input array | Container is cleared and no cards are rendered |

---

## 🗃 State & Data Model

| Variable | Type | Initial | Meaning |
|---|---|---|---|
| `cachedShows` | `Show[]` | `[]` | Flat array of `show` objects from the **most recent successful** search |

### `Show` shape (fields the app relies on)

```ts
{
  name:    string,
  genres:  string[],
  rating:  { average: number | null } | null,
  summary: string | null,   // may contain HTML, e.g. "<p>...</p>"
  // …other TVmaze fields are ignored
}
```

### State transitions

| Event | Effect on `cachedShows` |
|---|---|
| Page load (`fetchShows("avengers")`) | Replaced with the response |
| New search succeeds | Replaced with the response |
| New search fails | **Unchanged** — previous data remains in memory |
| Genre filter change | Unchanged (filtering is derived, not stored) |
| Restart / reload | Reset to `[]`, then repopulated by the initial search |

---

## 🎯 Genre Filtering

```js
genreFilter.addEventListener("change", () => {
  const selected = genreFilter.value;
  if (selected === "all") {
    renderShows(cachedShows);
  } else {
    const filtered = cachedShows.filter((show) => show.genres.includes(selected));
    renderShows(filtered);
  }
});
```

| Aspect | Behavior |
|---|---|
| Source of truth | `cachedShows` (never the DOM) |
| Match rule | `show.genres.includes(selected)` — exact, case-sensitive genre string |
| `all` sentinel | Renders the unfiltered cache |
| Re-select after filtering | Works; filter always applies to the full cache, not the visible subset |
| No match | Container clears silently; **`#status-msg` is not updated** |
| Network cost | Zero |

> ⚠️ The status line still shows the count for the **full** result set after filtering. If you want accurate counts, update `#status-msg` inside this handler.

---

## 🚨 Error Handling & Status Messages

| Condition | `#status-msg` text | `#results` |
|---|---|---|
| Request started | `Loading...` | Cleared immediately |
| Success, N > 0 | `Found N result(s).` | N cards |
| Success, N = 0 | `No matching titles found.` | Empty |
| Non-2xx response | `Failed to load data: HTTP Error: {status}` | Empty |
| Network failure | `Failed to load data: Failed to fetch` (browser-dependent wording) | Empty |
| Genre filter yields nothing | *(unchanged)* | Empty |

The `try/catch` covers the fetch, the `response.ok` check, `response.json()`, and the render pipeline — any exception thrown in that block surfaces the same way.

---

## 🔒 Security Notes

- **XSS-safe rendering** — `title.textContent`, `meta.textContent` and `summary.textContent` are all used, so API-supplied strings cannot inject markup or execute script. Even without the regex strip, `textContent` would neutralise the payload.
- **Tag stripping is cosmetic, not a security control** — `/<[^>]*>/g` is a simple regex that handles TVmaze's `<p>` wrappers but is not a general-purpose HTML parser. It can mangle text containing `<` or `>` (e.g. `1 < 2 > 1`).
- **Query encoding** — `encodeURIComponent()` prevents query-string injection into the upstream request.
- **No secrets** — the endpoint is public and keyless, so there is nothing to leak.
- **No `innerHTML` with external data** — the only `innerHTML` writes are `""` (clearing) and the static `'<option value="all">All Genres</option>'` template.

---

## 🎨 Customization

### Change the default landing query

Edit the final line of `app.js`:

```js
fetchShows("avengers");   // → fetchShows("breaking bad");
```

### Sort genre options alphabetically

```js
[...genres].sort().forEach((genre) => { /* … */ });
```

### Show poster images

TVmaze returns `show.image.medium` / `show.image.original`. Add an `<img>` to the card:

```js
if (show.image && show.image.medium) {
  const img = document.createElement("img");
  img.src = show.image.medium;
  img.alt = show.name;
  card.appendChild(img);
}
```

### Add a minimum-rating filter

1. Add a second `<select id="rating-filter">` to `index.html`.
2. In its `change` handler, filter `cachedShows` by `show.rating?.average >= value`.
3. Combine it with the genre predicate so both filters compose.

### Add debounced live search

Wire an `input` listener with a timeout instead of relying on `submit`:

```js
let debounceId;
searchInput.addEventListener("input", () => {
  clearTimeout(debounceId);
  debounceId = setTimeout(() => {
    const q = searchInput.value.trim();
    if (q) fetchShows(q);
  }, 400);
});
```

> Keep the `submit` handler too, so pressing **Enter** still works.

### Update the status line when filtering

```js
genreFilter.addEventListener("change", () => {
  const selected = genreFilter.value;
  const list = selected === "all"
    ? cachedShows
    : cachedShows.filter((s) => s.genres.includes(selected));
  renderShows(list);
  statusMsg.textContent = list.length
    ? `Showing ${list.length} of ${cachedShows.length} result(s).`
    : "No titles match the selected genre.";
});
```

### Style the app

Add a `<style>` block or external stylesheet targeting:

| Selector | Target |
|---|---|
| `#search-form` | Inline flex layout for input + select + button |
| `#results article` | Card box-shadow, padding, border-radius |
| `#results hr` | Separator visibility (or hide it once cards are styled) |
| `#status-msg` | Muted text, reserved height to prevent layout shift |
| `#results img` | Poster sizing and aspect ratio |

---

## 🌐 Deployment

Fully static — any static host works.

### GitHub Pages (recommended)

1. Push the repo to GitHub.
2. **Settings → Pages**.
3. **Build and deployment → Deploy from a branch**.
4. Branch `main`, folder `/ (root)` → **Save**.
5. Live at `https://<your-username>.github.io/movie-show-discovery/`.

### Other options

- **Netlify** — drag the folder into the dashboard, or connect the repo (no build command, publish directory `.`).
- **Vercel** — import the repo, framework preset **Other**, output directory `.`.
- **Cloudflare Pages** — connect the repo, no build command, output directory `/`.

> The TVmaze API is public and CORS-enabled, so no proxy or serverless function is needed on any host.

---

## 🧪 Testing Checklist

| # | Scenario | Expected |
|---|---|---|
| 1 | Load page fresh | "Loading..." → cards for "avengers"; status shows `Found N result(s).` |
| 2 | Genre dropdown after load | `All Genres` + every distinct genre from the results |
| 3 | Select a genre | Only matching cards remain; no network request in DevTools |
| 4 | Select `All Genres` | Full result set returns |
| 5 | Submit an empty search | Blocked by `required`; no request fires |
| 6 | Submit `batman` | Status returns to "Loading...", old cards disappear, new cards render |
| 7 | Genre dropdown after a new search | Options are rebuilt for the new result set |
| 8 | Search gibberish (`zzzzqqq`) | `No matching titles found.`; results empty; filter has only `All Genres` |
| 9 | Go offline, then search | `Failed to load data: Failed to fetch`; results empty |
| 10 | DevTools → Network → throttle/block the API | HTTP error path shows `HTTP Error: {status}` |
| 11 | Inspect a card's summary | No `<p>` tags in the rendered text |
| 12 | Click **Search** with the same query twice | Cards re-render with no duplicates (container is cleared each time) |
| 13 | Rapidly search two different titles | Last response to resolve wins — see [Known Limitations](#-known-limitations) |

---

## 🚧 Known Limitations

- **No request cancellation.** Two quick searches can resolve out of order; whichever response lands last overwrites `cachedShows` and the DOM. Fix with `AbortController`, or ignore responses whose query no longer matches the input.
- **Stale cache after a failed search.** The `catch` block does not clear `cachedShows`. The genre dropdown keeps the *previous* query's options, so selecting one after a failure will render stale cards from the old search.
- **Status line ignores filtering.** `Found N result(s).` always reflects `cachedShows.length`, not the filtered count.
- **`rating.average === 0` displays as `"N/A"`.** The truthiness check treats `0` as absent; use `show.rating?.average ?? "N/A"` to preserve a genuine zero.
- **Regex tag stripping is brittle.** `/<[^>]*>/g` handles TVmaze's simple `<p>` wrappers but can corrupt legitimate text containing angle brackets.
- **No pagination or result cap.** The endpoint can return a large array; every result is rendered into the DOM at once.
- **Genre options are unsorted.** They follow insertion order, which can look arbitrary.
- **No accessibility affordances.** `#status-msg` has no `aria-live`, `#results` has no `aria-busy`, cards jump from `<h1>` to `<h3>` (skipping `<h2>`), and focus is not managed after a search.
- **No images.** TVmaze provides poster URLs that are never used.
- **No CSS.** Layout relies entirely on browser defaults.
- **Minimal error differentiation.** Network, HTTP and parse errors share one message template; there is no retry button.
- **Rate limiting unhandled.** Exceeding TVmaze's ~20 requests/10 s limit returns `429`, shown as a raw `HTTP Error: 429`.
- **TVmaze is a TV-show API.** Despite the app's "Movie & Show" title, the endpoint returns television series only.

---

## 🤝 Contributing

1. Fork the repository
2. Create a branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "feat: add my feature"`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

Please keep the project **dependency-free** and match the existing style (2-space indent, `const`/`let`, `textContent` over `innerHTML` for any API-derived string).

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