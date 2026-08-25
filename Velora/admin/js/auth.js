document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("admin-login-form");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const result = window.Velora.loginUser(data.get("email"), data.get("password"), "admin");
    const error = document.getElementById("login-error");
    if (!result.ok) {
      error.textContent = result.message;
      error.classList.add("show");
      return;
    }
    error.classList.remove("show");
    window.AdminApp.mount();
  });
});
