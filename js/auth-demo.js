document.getElementById("demoForm").addEventListener("submit", event => {
  event.preventDefault();
  alert("UI preview only: Firebase Authentication has not been connected yet. Do not enter a real password here.");
});