import { auth, db } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const form = document.querySelector("[data-auth-form]");
const message = document.getElementById("authMessage");
const submit = form?.querySelector('button[type="submit"]');

function showMessage(text, type = "error") {
  if (!message) return;
  message.textContent = text;
  message.dataset.type = type;
  message.hidden = false;
}
function friendlyError(error) {
  const map = {
    "auth/email-already-in-use": "This email already has an account. Please sign in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Choose a stronger password (at least 6 characters).",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-not-found": "No account was found for this email.",
    "auth/too-many-requests": "Too many attempts. Please wait and try again.",
    "auth/network-request-failed": "Network issue. Check your internet connection."
  };
  return map[error.code] || "Something went wrong. Please try again.";
}

if (form) {
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const email = form.elements.namedItem("email").value.trim();
    const password = form.elements.namedItem("password").value;
    const isRegister = form.dataset.mode === "register";
    const name = isRegister ? form.elements.namedItem("name").value.trim() : "";

    if (isRegister && name.length < 2) return showMessage("Please enter your name.");
    if (password.length < 6) return showMessage("Password must be at least 6 characters.");

    submit.disabled = true;
    submit.textContent = isRegister ? "Creating account…" : "Signing in…";
    message.hidden = true;

    try {
      if (isRegister) {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(credential.user, { displayName: name });
        await setDoc(doc(db, "users", credential.user.uid), {
          uid: credential.user.uid,
          displayName: name,
          email,
          preferredLanguage: "English",
          role: "user",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        try { await sendEmailVerification(credential.user); } catch (e) {
          console.warn("Verification email could not be sent:", e);
        }
        window.location.href = "account.html?welcome=1";
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        window.location.href = "account.html";
      }
    } catch (error) {
      showMessage(friendlyError(error));
      submit.disabled = false;
      submit.textContent = isRegister ? "Create account →" : "Sign in →";
    }
  });
}

document.getElementById("forgotPassword")?.addEventListener("click", async () => {
  const email = form?.elements.namedItem("email")?.value.trim();
  if (!email) return showMessage("Enter your email address first.");
  try {
    await sendPasswordResetEmail(auth, email);
    showMessage("Password reset email sent. Check your inbox.", "success");
  } catch (error) {
    showMessage(friendlyError(error));
  }
});

document.getElementById("signOutButton")?.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});

const accountName = document.getElementById("accountName");
const accountEmail = document.getElementById("accountEmail");
const accountStatus = document.getElementById("accountStatus");
const accountGate = document.getElementById("accountGate");

if (accountName || accountGate) {
  onAuthStateChanged(auth, user => {
    if (!user) {
      window.location.replace("login.html");
      return;
    }
    if (accountName) accountName.textContent = user.displayName || "Listener";
    if (accountEmail) accountEmail.textContent = user.email || "";
    if (accountStatus) accountStatus.textContent = user.emailVerified ? "Email verified" : "Email not verified yet";
    if (accountGate) accountGate.hidden = false;
  });
}
