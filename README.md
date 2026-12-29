# Audio Library — Phase 1 foundation

A responsive dark-theme audiobook discovery website starter, built with HTML, CSS and vanilla JavaScript.

## Included
- Responsive homepage with dark streaming-inspired design
- Sidebar navigation and mobile menu
- Search by title/author keywords
- Category and language filters
- Sample audiobook cards with original CSS cover artwork
- Favourites interaction (demo only; not persisted)
- Player shell (UI only; no audio files connected)
- Login and registration page layouts (demo only)
- Beginner-friendly file structure

## Run locally
1. Download and extract the project.
2. Open the `audio-library` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. Test at desktop and mobile viewport sizes.

No build step or package installation is required for this phase.

## Publish on GitHub Pages
1. Create a GitHub repository, for example `audio-library`.
2. Upload the contents of this folder to the repository root (not the enclosing ZIP).
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then save.
6. Open the published URL after GitHub finishes deploying.

## Important: current limitations
This is Phase 1: a front-end foundation and visual homepage.
- Login/register forms are placeholders. They do not create accounts or authenticate users.
- Sample book cards are illustrative catalogue placeholders, not real book/audio offerings.
- The player does not stream audio yet. Add only audio you own or are licensed to distribute.
- Favourites are not saved between visits.
- There is no admin panel or database yet.

## Planned next phase
Connect Firebase Authentication, Firestore and protected audio storage. Add server-verified admin roles and secure storage rules before accepting real users or uploads.

## Before launch
Add a privacy policy, terms, contact details, rights/licensing records for every title and recording, and test security rules. Never place service-account private keys in frontend code.


## Phase 2
See `README-PHASE-2.md` for Firebase Authentication setup, Firestore profile creation, and security rules.
