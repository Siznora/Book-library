# Audio Library — Phase 3 (Audiobook catalogue + player)

This is an overlay package for the existing Phase 1 + Phase 2 repository.
It does not replace `index.html`, `js/app.js`, `js/firebase.js`, or Firebase config.

## A. Add the two files
Copy:
- `js/phase3.js` to your repository's `js/phase3.js`
- `css/phase3.css` to your repository's `css/phase3.css`

## B. Edit the existing `index.html`
1. In the `<head>`, directly after `css/style.css`, add:
   `<link rel="stylesheet" href="css/phase3.css">`
2. Find the existing `<div class="book-grid" id="bookGrid"> ... </div>` and replace only its contents with nothing, keeping the opening and closing div:
   `<div class="book-grid" id="bookGrid" aria-live="polite"></div>`
3. Immediately before `<div class="toast" id="toast" role="status"></div>`, add:
   `<audio id="audioElement" preload="metadata"></audio>`
4. Immediately after the existing `<script src="js/app.js"></script>`, add:
   `<script type="module" src="js/phase3.js"></script>`
5. In the mini-player, replace the three player control buttons with:
   `<button class="player-skip" id="backButton" aria-label="Back 15 seconds">↶</button><button class="player-play" id="playButton" aria-label="Play" disabled>▶</button><button class="player-skip" id="forwardButton" aria-label="Forward 15 seconds">↷</button>`

## C. Firestore book records
The existing `firestore.rules` already allows public read access to `/books/{bookId}` and denies client writes.
Create documents manually in Firebase Console → Firestore Database → Start collection → `books`.
Each document should have these fields:

| Field | Type | Example |
|---|---|---|
| title | string | The Art of Being |
| author | string | Public-domain author |
| language | string | English (or Hindi) |
| category | string | Philosophy |
| description | string | Short summary |
| coverUrl | string | HTTPS image URL (optional) |
| audioUrl | string | HTTPS MP3 audio URL |
| duration | string | 2 hr 15 min |
| isPublished | boolean | true |

Only publish audio you created or have permission to distribute. A public-domain text does not automatically make a modern translation, narration, or recording public domain. Check the exact audio recording and cover-image rights too.

## D. Test
- Wait for GitHub Pages deployment.
- Open the homepage and refresh.
- If no published records exist, the page shows “No published audiobooks yet”.
- Add one test record with a valid HTTPS audio file you have rights to use.
- Test Play/Pause, seek bar, and 15-second skip buttons.

## Important
- Favourites are currently stored only in this browser/device using local storage.
- The player streams from the HTTPS audio URL; it does not upload audio files.
- This phase does not yet include an admin upload dashboard or Firebase Storage upload flow. Those are planned for Phase 4.
- Firestore read access is public for published catalogue entries. Never put private data in book documents.
