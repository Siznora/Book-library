import { auth, db, storage } from "./firebase.js";
import {
  signInWithEmailAndPassword, onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {
  collection, addDoc, updateDoc, deleteDoc, doc, getDocs, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import {
  ref, uploadBytes, getDownloadURL, deleteObject
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js";

const $ = id => document.getElementById(id);
const accessPanel = $("accessPanel");
const dashboard = $("dashboard");
const loginForm = $("loginForm");
const bookForm = $("bookForm");
let currentBooks = [];
let currentUser = null;
let existingAudioPath = "";
let existingCoverPath = "";
let existingAudioUrl = "";
let existingCoverUrl = "";

function message(id, text, error = false) {
  const node = $(id);
  if (node) {
    node.textContent = text;
    node.style.color = error ? "#ff9eae" : "#bcb4d1";
  }
}
function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);
}
function setLoggedIn(user) {
  currentUser = user;
  accessPanel.hidden = true;
  dashboard.hidden = false;
  $("signOutButton").hidden = false;
  $("adminIdentity").textContent = user.email || user.uid;
}
function resetForm() {
  bookForm.reset();
  $("bookId").value = "";
  $("formTitle").textContent = "Add a new audiobook";
  $("saveButton").textContent = "Save audiobook";
  existingAudioPath = existingCoverPath = existingAudioUrl = existingCoverUrl = "";
  $("existingLinks").innerHTML = "";
  $("audioFileName").textContent = "No new audio selected";
  $("coverFileName").textContent = "No new cover selected";
  message("formMessage", "");
}
function openEditor(book = null) {
  resetForm();
  if (book) {
    $("formTitle").textContent = "Edit audiobook";
    $("saveButton").textContent = "Update audiobook";
    $("bookId").value = book.id;
    $("title").value = book.title || "";
    $("author").value = book.author || "";
    $("language").value = book.language || "English";
    $("category").value = book.category || "";
    $("duration").value = book.duration || "";
    $("description").value = book.description || "";
    $("isPublished").checked = book.isPublished === true;
    existingAudioUrl = book.audioUrl || "";
    existingCoverUrl = book.coverUrl || "";
    existingAudioPath = book.audioPath || "";
    existingCoverPath = book.coverPath || "";
    $("existingLinks").innerHTML =
      (existingAudioUrl ? `<a href="${safeText(existingAudioUrl)}" target="_blank" rel="noopener">Current audio file ↗</a>` : "No audio uploaded yet.") +
      (existingCoverUrl ? `<a href="${safeText(existingCoverUrl)}" target="_blank" rel="noopener">Current cover image ↗</a>` : "");
  }
  $("editorPanel").scrollIntoView({ behavior: "smooth", block: "start" });
}
async function loadBooks() {
  message("listMessage", "Loading books…");
  try {
    const snapshot = await getDocs(collection(db, "books"));
    currentBooks = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a,b) => String(a.title || "").localeCompare(String(b.title || "")));
    renderBooks();
  } catch (error) {
    console.error(error);
    message("listMessage", "Could not load books. Check Firestore rules and admin access.", true);
  }
}
function renderBooks() {
  $("totalCount").textContent = currentBooks.length;
  $("publishedCount").textContent = currentBooks.filter(b => b.isPublished === true).length;
  $("draftCount").textContent = currentBooks.filter(b => b.isPublished !== true).length;
  const body = $("booksTable");
  if (!currentBooks.length) {
    body.innerHTML = `<tr><td class="empty" colspan="5">No audiobooks added yet. Choose “Add audiobook” to begin.</td></tr>`;
    return;
  }
  body.innerHTML = currentBooks.map(book => `<tr>
    <td><strong>${safeText(book.title || "Untitled")}</strong><br><small>${safeText(book.author || "")}</small></td>
    <td>${safeText(book.language || "—")}</td><td>${safeText(book.category || "—")}</td>
    <td><span class="status ${book.isPublished ? "live" : ""}">${book.isPublished ? "Published" : "Draft"}</span></td>
    <td><div class="actions"><button class="small-button" data-edit="${safeText(book.id)}">Edit</button><button class="small-button" data-toggle="${safeText(book.id)}">${book.isPublished ? "Unpublish" : "Publish"}</button><button class="small-button danger" data-delete="${safeText(book.id)}">Delete</button></div></td>
  </tr>`).join("");
}
function validateFile(file, kind) {
  if (!file) return;
  if (kind === "audio") {
    const allowed = ["audio/mpeg","audio/mp4","audio/aac","audio/ogg","audio/wav","audio/x-wav","audio/mp3"];
    const extOk = /\.(mp3|m4a|aac|ogg|wav)$/i.test(file.name);
    if (!allowed.includes(file.type) && !extOk) throw new Error("Choose an MP3, M4A, AAC, OGG or WAV audio file.");
    if (file.size > 200 * 1024 * 1024) throw new Error("Audio file must be 200 MB or smaller.");
  } else {
    if (!["image/jpeg","image/png","image/webp"].includes(file.type)) throw new Error("Cover must be JPG, PNG or WebP.");
    if (file.size > 8 * 1024 * 1024) throw new Error("Cover image must be 8 MB or smaller.");
  }
}
async function uploadFile(file, bookId, kind) {
  if (!file) return null;
  validateFile(file, kind);
  const ext = file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${kind === "audio" ? "audiobooks" : "covers"}/${bookId}/${kind}-${Date.now()}.${ext}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return { url: await getDownloadURL(storageRef), path };
}
bookForm.addEventListener("submit", async event => {
  event.preventDefault();
  const save = $("saveButton");
  const audioFile = $("audioFile").files[0] || null;
  const coverFile = $("coverFile").files[0] || null;
  save.disabled = true;
  try {
    validateFile(audioFile, "audio");
    validateFile(coverFile, "cover");
    const id = $("bookId").value;
    const data = {
      title: $("title").value.trim(),
      author: $("author").value.trim(),
      language: $("language").value,
      category: $("category").value.trim(),
      duration: $("duration").value.trim(),
      description: $("description").value.trim(),
      isPublished: $("isPublished").checked,
      updatedAt: serverTimestamp()
    };
    if (!data.title || !data.category) throw new Error("Title and category are required.");
    let bookId = id;
    if (!bookId) {
      // Create draft first so uploaded files have a stable book ID.
      const created = await addDoc(collection(db, "books"), { ...data, isPublished: false, createdAt: serverTimestamp() });
      bookId = created.id;
    }
    if (audioFile) {
      const uploaded = await uploadFile(audioFile, bookId, "audio");
      data.audioUrl = uploaded.url; data.audioPath = uploaded.path;
    } else if (existingAudioUrl) {
      data.audioUrl = existingAudioUrl; data.audioPath = existingAudioPath;
    }
    if (coverFile) {
      const uploaded = await uploadFile(coverFile, bookId, "cover");
      data.coverUrl = uploaded.url; data.coverPath = uploaded.path;
    } else if (existingCoverUrl) {
      data.coverUrl = existingCoverUrl; data.coverPath = existingCoverPath;
    }
    if (!data.audioUrl) throw new Error("Select an audiobook audio file before saving.");
    if (id) await updateDoc(doc(db, "books", id), data);
    else await updateDoc(doc(db, "books", bookId), data);
    resetForm();
    await loadBooks();
    message("listMessage", "Audiobook saved successfully.");
  } catch (error) {
    console.error(error);
    message("formMessage", error.message || "Could not save audiobook.", true);
  } finally {
    save.disabled = false;
  }
});
$("booksTable").addEventListener("click", async event => {
  const button = event.target.closest("button");
  if (!button) return;
  const book = currentBooks.find(item => item.id === (button.dataset.edit || button.dataset.toggle || button.dataset.delete));
  if (!book) return;
  if (button.dataset.edit) { openEditor(book); return; }
  if (button.dataset.toggle) {
    try {
      await updateDoc(doc(db, "books", book.id), { isPublished: !book.isPublished, updatedAt: serverTimestamp() });
      await loadBooks();
    } catch (error) { message("listMessage", error.message, true); }
    return;
  }
  if (button.dataset.delete) {
    if (!confirm(`Delete “${book.title || "this audiobook"}” from the catalogue? This also attempts to remove its uploaded files.`)) return;
    try {
      await deleteDoc(doc(db, "books", book.id));
      for (const path of [book.audioPath, book.coverPath]) {
        if (path) { try { await deleteObject(ref(storage, path)); } catch (err) { console.warn("Storage cleanup:", err); } }
      }
      await loadBooks();
    } catch (error) { message("listMessage", error.message, true); }
  }
});
loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  message("accessMessage", "Signing in…");
  try {
    await signInWithEmailAndPassword(auth, $("email").value.trim(), $("password").value);
  } catch (error) { message("accessMessage", error.message, true); }
});
onAuthStateChanged(auth, async user => {
  if (!user) {
    currentUser = null; dashboard.hidden = true; accessPanel.hidden = false; $("signOutButton").hidden = true;
    return;
  }
  try {
    const token = await user.getIdTokenResult(true);
    if (token.claims.admin !== true) {
      await signOut(auth);
      message("accessMessage", "This account does not have admin permission. Ask the project owner to assign the admin custom claim.", true);
      return;
    }
    setLoggedIn(user);
    await loadBooks();
  } catch (error) {
    console.error(error);
    await signOut(auth);
    message("accessMessage", "Could not verify admin access. Try again.", true);
  }
});
$("signOutButton").addEventListener("click", () => signOut(auth));
$("newBookButton").addEventListener("click", () => openEditor());
$("cancelEditButton").addEventListener("click", resetForm);
$("refreshButton").addEventListener("click", loadBooks);
$("audioFile").addEventListener("change", e => $("audioFileName").textContent = e.target.files[0]?.name || "No new audio selected");
$("coverFile").addEventListener("change", e => $("coverFileName").textContent = e.target.files[0]?.name || "No new cover selected");
