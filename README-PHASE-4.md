# Audio Library — Phase 4

## What this phase adds
- Secure admin-only dashboard at `admin.html`.
- Upload audiobook audio and cover images to Firebase Storage.
- Add, edit, publish, unpublish and delete Firestore book records.
- Public catalogue can read only published books; admin can manage all books.
- Firebase Storage files are public-read, admin-write only.
- Admin access is checked using the Firebase Authentication custom claim `admin: true`.

## Files in this ZIP
Upload these files into the matching paths in the existing repository:
- `admin.html` → repository root
- `css/admin.css` → `css/`
- `js/admin.js` → `js/`
- `js/firebase.js` → replace the existing file (adds Storage export)
- `firestore.rules` → replace the existing rules file
- `storage.rules` → repository root
- `set-admin.mjs` → repository root (run locally only; do not deploy it)

Keep your existing `js/firebase-config.js`, `js/auth.js`, `js/phase3.js`, homepage and other Phase 1–3 files.

## Step 1 — Upload the website files
Upload the files above to the exact paths. Replace `js/firebase.js` and `firestore.rules` when GitHub asks. Do not create a second copy of an existing file.

## Step 2 — Deploy Firestore rules
Firebase Console → Firestore Database → Rules.
Replace the current rules with the included `firestore.rules`, then click **Publish**.
These rules keep each user's profile private, allow public reading of published books, and reserve book/category writes for admins.

## Step 3 — Deploy Storage rules
Firebase Console → Storage → Rules.
Paste the included `storage.rules`, then click **Publish**.
The dashboard accepts audio files up to 200 MB and cover images up to 8 MB. Firebase Storage plan/billing requirements and quotas still apply; check the Firebase console for your project's current plan.

## Step 4 — Assign the first admin securely
A Firebase account is NOT an admin just because its Firestore profile says `role: "admin"`. The dashboard trusts only the server-issued custom claim `admin: true`.

1. Create your own account using the existing Audio Library registration page.
2. In Firebase Console → Authentication → Users, copy your account's **UID**.
3. In Firebase Console → Project settings → Service accounts, generate a private service-account key JSON. Keep it on your own computer in a private folder. Never upload it to GitHub, Firebase Hosting, the website, a chat, or share it.
4. Install Node.js on your computer. In a private local folder, put `set-admin.mjs` and run:
   `npm init -y`
   `npm install firebase-admin`
5. Set the environment variable `GOOGLE_APPLICATION_CREDENTIALS` to the full local path of the downloaded service-account JSON.
   - macOS/Linux: `export GOOGLE_APPLICATION_CREDENTIALS="/private/path/service-account.json"`
   - Windows PowerShell: `$env:GOOGLE_APPLICATION_CREDENTIALS="C:\private\path\service-account.json"`
6. Run:
   `node set-admin.mjs YOUR_FIREBASE_USER_UID`
7. Sign out and sign in again at `admin.html`. The dashboard refreshes the token and checks the admin claim.

**Never put the service-account JSON or private key into `firebase-config.js`.** The web config is not a service-account credential; the service-account private key is highly sensitive. If you cannot safely use a computer/terminal, pause here and ask for help from a trusted adult/technical person rather than sharing the key.

## Step 5 — Open dashboard
Open:
`https://siznora.github.io/Book-library/admin.html`
Sign in with the account whose UID was assigned the custom claim.

## Step 6 — Add your first audiobook
- Click **Add audiobook**.
- Enter title, language, category and optional author/description/duration.
- Select an audio file. A valid audio file is required before saving.
- Optionally select a JPG/PNG/WebP cover.
- Leave Publish unchecked to save a draft, or check it to publish.
- A published book should appear in the public catalogue when Phase 3 catalogue code is connected and its query uses `isPublished == true`.

## Important integration check for Phase 3
The Phase 3 catalogue expects a public collection query for `books` where `isPublished == true` and uses:
- `title`
- `author`
- `language`
- `category`
- `audioUrl`
- optional `coverUrl`, `duration`

The admin dashboard writes those same field names, plus `audioPath`, `coverPath`, `description`, `createdAt`, and `updatedAt`.

If your current `index.html` does not yet include the Phase 3 script/audio elements, finish the Phase 3 integration steps before expecting the live catalogue/player to work. This Phase 4 package does not replace the homepage.

## Copyright and content rights
Use recordings you have the right to distribute. A public-domain book text does not automatically make a modern translation, narration, audiobook recording, or cover image public domain. Check the rights and license conditions for each separate asset. Keep attribution and comply with any Creative Commons conditions.

## Troubleshooting
- **Permission denied:** verify the account has the `admin: true` custom claim, then sign out/in; verify both rules were published.
- **Audio upload rejected:** check file type, file size, Storage rules, Firebase Storage setup and project quota/plan.
- **Book not visible publicly:** confirm `isPublished` is checked, `audioUrl` exists, and Phase 3 catalogue script is loaded on the homepage.
- **Firebase Storage not available:** enable/initialize Storage in the Firebase project and check the console for any billing/plan requirement.
- **No admin claim:** do not edit a Firestore role field. Repeat the trusted local custom-claim step.

This is a first admin workflow for a static GitHub Pages site. Firebase rules enforce the actual permissions; hiding the admin page or relying on front-end checks alone is not security.
