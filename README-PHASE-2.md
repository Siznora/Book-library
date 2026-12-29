# Audio Library — Phase 2: Firebase Authentication

Phase 2 adds real email/password account creation, sign-in, password reset,
basic Firestore user profiles, an account page, and starter Firestore rules.

## 1. Create and configure Firebase

1. Open https://console.firebase.google.com/ and create a project.
2. In Project settings, add a **Web app** and copy its Firebase config.
3. Open `js/firebase-config.js` and replace every placeholder value.
4. In Firebase Console → Authentication → Get started → Sign-in method,
   enable **Email/Password**.
5. In Authentication → Settings → Authorized domains, add your GitHub Pages
   host, for example `YOUR-USERNAME.github.io` (host only, no `https://` or path).
6. In Firestore Database → Create database, choose a location and start in
   production mode.
7. Open Firestore Rules, paste the contents of `firestore.rules`, and publish.

## 2. Upload to GitHub

Upload all files and folders from this project into the same repository as
Phase 1. Keep the folder structure unchanged. Commit the files and wait for
GitHub Pages to deploy.

## 3. Test

- Open the deployed site using its HTTPS GitHub Pages URL.
- Create a test account from `register.html`.
- Confirm the user appears under Firebase Authentication.
- Confirm a `users` document with the same UID appears in Firestore.
- Sign out, then sign in again.
- Test the password reset link from the sign-in page.

Do not test ES modules by double-clicking an HTML file (`file://`). Use GitHub
Pages or a local development server.

## Security notes

- Firebase web config is not a server secret; security comes from Authentication
  and Firestore/Storage rules. Never put service-account private keys in this site.
- The profile `role` is always set to `user` by registration. Do not grant admin
  access by editing this field from the browser. Later admin access must use
  trusted Firebase Admin SDK custom claims.
- Keep the rules restrictive. The provided rules allow users to access only
  their own profile. Book and category documents are public-read and client
  writes are disabled.
- Passwords are handled by Firebase Authentication; this project never stores
  passwords in Firestore.
- Email verification is requested after registration, but verification is not
  currently enforced as a login gate.

## Current status

Working after Firebase configuration: email/password registration, sign-in,
password reset email, sign-out, and user profile creation.

Not included yet: audiobook uploads, audio streaming, favourites, listening
history, bookmarks, admin dashboard, custom-claim admin roles, and Storage
rules. Those belong to later phases.

## Firebase SDK

This project uses Firebase Web SDK 12.6.0 through Google's hosted ES modules.
