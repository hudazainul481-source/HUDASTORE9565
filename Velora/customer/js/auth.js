document.addEventListener("DOMContentLoaded", () => {
  const V = window.Velora;
  if (V.currentUser("customer") && /(?:login|register)\.html$/.test(window.location.pathname)) {
    window.location.replace("index.html");
    return;
  }

  const loginForm = document.getElementById("customer-login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(loginForm);
      const result = V.loginUser(data.get("email"), data.get("password"), "customer");
      const error = document.getElementById("auth-error");
      if (!result.ok) {
        error.textContent = result.message;
        error.classList.add("show");
        return;
      }
      window.location.href = "index.html";
    });
  }

  const registerForm = document.getElementById("customer-register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(registerForm);
      const error = document.getElementById("auth-error");
      const values = {
        name: String(data.get("name")).trim(),
        phone: String(data.get("phone")).trim(),
        email: String(data.get("email")).trim(),
        password: String(data.get("password")),
        confirmPassword: String(data.get("confirmPassword"))
      };
      let message = "";
      if (!window.VeloraValidation.email(values.email)) message = "Format email tidak valid.";
      else if (!window.VeloraValidation.phone(values.phone)) message = "Nomor HP tidak valid.";
      else if (!window.VeloraValidation.password(values.password)) {
        message = "Password minimal 6 karakter.";
      } else if (values.password !== values.confirmPassword) {
        message = "Konfirmasi password tidak sama.";
      }
      if (message) {
        error.textContent = message;
        error.classList.add("show");
        return;
      }
      const result = V.registerUser(values);
      if (!result.ok) {
        error.textContent = result.message;
        error.classList.add("show");
        return;
      }
      window.location.href = "index.html";
    });
  }

  document.getElementById("forgot-password")?.addEventListener("click", () => {
    const email = window.prompt("Masukkan email akun untuk simulasi pemulihan:");
    if (!email) return;
    const exists = V.getUsers().some(
      (user) => user.role === "customer" && user.email.toLowerCase() === email.trim().toLowerCase()
    );
    window.alert(
      exists
        ? "Simulasi berhasil. Pada Stage 2, tautan reset akan dikirim melalui email."
        : "Email customer tidak ditemukan."
    );
  });
});
