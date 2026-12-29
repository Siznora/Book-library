(() => {
  const searchInput = document.getElementById("searchInput");
  const languageFilter = document.getElementById("languageFilter");
  const categoryButtons = [...document.querySelectorAll(".filter-pill")];
  const cards = [...document.querySelectorAll(".book-card")];
  const emptyState = document.getElementById("emptyState");
  const toast = document.getElementById("toast");
  let activeCategory = "All";
  let toastTimer;

  document.getElementById("year").textContent = new Date().getFullYear();

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  function filterBooks() {
    const term = (searchInput.value || "").trim().toLowerCase();
    const language = languageFilter.value;
    let visible = 0;
    cards.forEach(card => {
      const matchesTerm = (card.dataset.search + " " + card.innerText).toLowerCase().includes(term);
      const matchesCategory = activeCategory === "All" || card.dataset.category === activeCategory;
      const matchesLanguage = language === "All" || card.dataset.language === language;
      const show = matchesTerm && matchesCategory && matchesLanguage;
      card.hidden = !show;
      if (show) visible++;
    });
    emptyState.hidden = visible !== 0;
  }

  categoryButtons.forEach(button => button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    categoryButtons.forEach(item => item.classList.toggle("selected", item === button));
    filterBooks();
  }));
  searchInput.addEventListener("input", filterBooks);
  languageFilter.addEventListener("change", filterBooks);

  document.querySelectorAll(".save-button").forEach(button => {
    button.addEventListener("click", () => {
      const saved = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(saved));
      button.classList.toggle("saved", saved);
      button.textContent = saved ? "♥" : "♡";
      showToast(saved ? "Saved to favourites (demo only)." : "Removed from favourites (demo only).");
    });
  });

  document.querySelectorAll("[data-play]").forEach(button => {
    button.addEventListener("click", () => {
      const title = button.dataset.play;
      document.getElementById("nowPlaying").textContent = title;
      document.getElementById("playerStatus").textContent = "Audio file not connected yet";
      showToast("This is a sample catalogue item. Add licensed audio to enable playback.");
    });
  });

  document.getElementById("closePlayer").addEventListener("click", () => {
    document.getElementById("nowPlaying").textContent = "Choose a book to begin";
    document.getElementById("playerStatus").textContent = "Audio previews will appear here";
  });

  const sidebar = document.getElementById("sidebar");
  const menuButton = document.getElementById("menuButton");
  menuButton.addEventListener("click", () => {
    const open = sidebar.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  document.addEventListener("click", event => {
    if (window.innerWidth <= 800 && sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) && !menuButton.contains(event.target)) {
      sidebar.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      searchInput.focus();
    }
    if (event.key === "Escape") {
      sidebar.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      searchInput.blur();
    }
  });
})();