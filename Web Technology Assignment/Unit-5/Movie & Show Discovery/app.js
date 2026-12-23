const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const genreFilter = document.getElementById("genre-filter");
const statusMsg = document.getElementById("status-msg");
const resultsContainer = document.getElementById("results");

let cachedShows = [];

async function fetchShows(query) {
  statusMsg.textContent = "Loading...";
  resultsContainer.innerHTML = "";

  try {
    const url = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();
    cachedShows = data.map((item) => item.show);

    populateGenreFilter(cachedShows);
    renderShows(cachedShows);
    statusMsg.textContent = cachedShows.length
      ? `Found ${cachedShows.length} result(s).`
      : "No matching titles found.";
  } catch (error) {
    statusMsg.textContent = `Failed to load data: ${error.message}`;
  }
}

function populateGenreFilter(shows) {
  const genres = new Set();
  shows.forEach((show) => show.genres.forEach((g) => genres.add(g)));

  genreFilter.innerHTML = '<option value="all">All Genres</option>';
  genres.forEach((genre) => {
    const opt = document.createElement("option");
    opt.value = genre;
    opt.textContent = genre;
    genreFilter.appendChild(opt);
  });
}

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
    const cleanText = show.summary ? show.summary.replace(/<[^>]*>/g, "") : "No description available.";
    summary.textContent = cleanText;

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(summary);
    resultsContainer.appendChild(card);
    resultsContainer.appendChild(document.createElement("hr"));
  });
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (query) {
    fetchShows(query);
  }
});

genreFilter.addEventListener("change", () => {
  const selected = genreFilter.value;
  if (selected === "all") {
    renderShows(cachedShows);
  } else {
    const filtered = cachedShows.filter((show) => show.genres.includes(selected));
    renderShows(filtered);
  }
});

// Default initial load
fetchShows("avengers");