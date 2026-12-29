import { db } from "./firebase.js";
import {
  collection, getDocs, query, where, orderBy
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const grid = document.getElementById("bookGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const languageFilter = document.getElementById("languageFilter");
const categoryButtons = [...document.querySelectorAll(".filter-pill")];
const audio = document.getElementById("audioElement");
const playerTitle = document.getElementById("nowPlaying");
const playerStatus = document.getElementById("playerStatus");
const playButton = document.getElementById("playButton");
const backButton = document.getElementById("backButton");
const forwardButton = document.getElementById("forwardButton");
const progress = document.querySelector(".progress-track");
const progressFill = progress?.querySelector("i");
const timeLabels = document.querySelectorAll(".player-progress span");
const toast = document.getElementById("toast");

let books = [];
let activeCategory = "All";
let currentBook = null;
let toastTimer;

function notify(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function safe(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}
function escapeHtml(value) {
  return safe(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[ch]);
}
function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}
function coverMarkup(book) {
  const cover = safe(book.coverUrl);
  if (cover && /^https:\/\//i.test(cover)) {
    return `<img class="p3-cover-image" src="${escapeHtml(cover)}" alt="${escapeHtml(book.title)} cover" loading="lazy">`;
  }
  return `<span class="p3-cover-fallback"><span>♫</span><b>${escapeHtml(book.title)}</b><small>${escapeHtml(book.author || "Audio Library")}</small></span>`;
}
function cardMarkup(book) {
  const id = escapeHtml(book.id);
  const title = escapeHtml(book.title || "Untitled audiobook");
  const author = escapeHtml(book.author || "Unknown author");
  const language = escapeHtml(book.language || "English");
  const category = escapeHtml(book.category || "General");
  const duration = book.duration ? escapeHtml(String(book.duration)) : "";
  return `<article class="book-card p3-book-card"
      data-id="${id}" data-category="${category}" data-language="${language}"
      data-search="${escapeHtml([book.title, book.author, book.category, book.language].join(" "))}">
    <button class="cover p3-cover" data-play-id="${id}" aria-label="Play ${title}">
      ${coverMarkup(book)}
      <span class="p3-play-overlay">▶ Play</span>
    </button>
    <div class="book-meta">
      <div><h3>${title}</h3><p>${author} · ${language}</p></div>
      <button class="save-button p3-save" data-save-id="${id}" aria-label="Save ${title}" aria-pressed="false">♡</button>
    </div>
    <div class="card-foot"><span>${category}</span><span>${duration}</span></div>
  </article>`;
}
function applyFilters() {
  const term = (searchInput?.value || "").trim().toLowerCase();
  const language = languageFilter?.value || "All";
  let visible = 0;
  grid?.querySelectorAll(".p3-book-card").forEach(card => {
    const show = (activeCategory === "All" || card.dataset.category === activeCategory)
      && (language === "All" || card.dataset.language === language)
      && (card.dataset.search || "").toLowerCase().includes(term);
    card.hidden = !show;
    if (show) visible++;
  });
  if (emptyState) {
    emptyState.hidden = visible !== 0;
    if (visible === 0) emptyState.textContent = books.length
      ? "No audiobooks match your search. Try another title or filter."
      : "No published audiobooks yet. Please check back soon.";
  }
}
function renderBooks() {
  if (!grid) return;
  grid.innerHTML = books.map(cardMarkup).join("");
  const saved = JSON.parse(localStorage.getItem("audioLibraryFavourites") || "[]");
  grid.querySelectorAll("[data-save-id]").forEach(button => {
    const isSaved = saved.includes(button.dataset.saveId);
    button.setAttribute("aria-pressed", String(isSaved));
    button.classList.toggle("saved", isSaved);
    button.textContent = isSaved ? "♥" : "♡";
  });
  applyFilters();
}
async function loadBooks() {
  if (!grid) return;
  grid.innerHTML = `<p class="p3-loading">Loading the audiobook library…</p>`;
  try {
    const q = query(collection(db, "books"), where("isPublished", "==", true));
    const snapshot = await getDocs(q);
    books = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(book => safe(book.audioUrl).startsWith("https://"))
      .sort((a, b) => safe(a.title).localeCompare(safe(b.title)));
    renderBooks();
  } catch (error) {
    console.error("Audio Library catalogue error:", error);
    grid.innerHTML = "";
    if (emptyState) {
      emptyState.hidden = false;
      emptyState.textContent = "Could not load the catalogue. Check Firestore setup and browser console.";
    }
    notify("Audiobook catalogue could not be loaded.");
  }
}
function playBook(book) {
  if (!book || !safe(book.audioUrl).startsWith("https://")) {
    notify("This audiobook does not have a valid HTTPS audio file yet.");
    return;
  }
  currentBook = book;
  audio.src = book.audioUrl;
  audio.load();
  playerTitle.textContent = book.title || "Audiobook";
  playerStatus.textContent = `${book.author || "Unknown author"} · ${book.language || ""}`;
  playButton.disabled = false;
  audio.play().then(() => {
    playButton.textContent = "Ⅱ";
    playButton.setAttribute("aria-label", "Pause");
  }).catch(() => {
    notify("Tap Play to start audio. The browser may block automatic playback.");
    playButton.textContent = "▶";
  });
}
grid?.addEventListener("click", event => {
  const play = event.target.closest("[data-play-id]");
  const save = event.target.closest("[data-save-id]");
  if (play) {
    const book = books.find(item => item.id === play.dataset.playId);
    playBook(book);
  }
  if (save) {
    const id = save.dataset.saveId;
    const saved = JSON.parse(localStorage.getItem("audioLibraryFavourites") || "[]");
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    localStorage.setItem("audioLibraryFavourites", JSON.stringify(next));
    const active = next.includes(id);
    save.setAttribute("aria-pressed", String(active));
    save.classList.toggle("saved", active);
    save.textContent = active ? "♥" : "♡";
    notify(active ? "Added to favourites on this device." : "Removed from favourites.");
  }
});
searchInput?.addEventListener("input", applyFilters);
languageFilter?.addEventListener("change", applyFilters);
categoryButtons.forEach(button => button.addEventListener("click", () => {
  activeCategory = button.dataset.category;
  categoryButtons.forEach(item => item.classList.toggle("selected", item === button));
  applyFilters();
}));

playButton?.addEventListener("click", () => {
  if (!audio.src) return;
  if (audio.paused) audio.play();
  else audio.pause();
});
audio?.addEventListener("play", () => {
  if (playButton) { playButton.textContent = "Ⅱ"; playButton.setAttribute("aria-label", "Pause"); }
});
audio?.addEventListener("pause", () => {
  if (playButton) { playButton.textContent = "▶"; playButton.setAttribute("aria-label", "Play"); }
});
audio?.addEventListener("timeupdate", () => {
  const duration = audio.duration || 0;
  if (progressFill) progressFill.style.width = duration ? `${(audio.currentTime / duration) * 100}%` : "0%";
  if (timeLabels.length >= 2) {
    timeLabels[0].textContent = formatTime(audio.currentTime);
    timeLabels[1].textContent = formatTime(duration);
  }
});
backButton?.addEventListener("click", () => { audio.currentTime = Math.max(0, audio.currentTime - 15); });
forwardButton?.addEventListener("click", () => { audio.currentTime = Math.min(audio.duration || Infinity, audio.currentTime + 15); });
progress?.addEventListener("click", event => {
  if (!audio.duration) return;
  const rect = progress.getBoundingClientRect();
  audio.currentTime = ((event.clientX - rect.left) / rect.width) * audio.duration;
});
document.getElementById("closePlayer")?.addEventListener("click", () => {
  audio.pause(); audio.removeAttribute("src"); audio.load(); currentBook = null;
  playerTitle.textContent = "Choose a book to begin";
  playerStatus.textContent = "Select an audiobook from the library";
  if (playButton) { playButton.disabled = true; playButton.textContent = "▶"; }
  if (progressFill) progressFill.style.width = "0%";
  if (timeLabels.length >= 2) { timeLabels[0].textContent = "0:00"; timeLabels[1].textContent = "0:00"; }
});
loadBooks();
