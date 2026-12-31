import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js";
import { firebaseConfig } from "./firebase-config.js";

const missing = Object.values(firebaseConfig).some(value =>
  typeof value !== "string" || !value.trim() ||
  value.includes("PASTE_") || value.includes("YOUR_PROJECT_ID")
);

if (missing) {
  throw new Error("Firebase is not configured. Edit js/firebase-config.js with your Firebase Web App settings.");
}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
