const passwordInput =
  document.getElementById("login-password") || document.getElementById("register-password");
const passwordToggle = document.getElementById("toggle-password");

if (passwordInput && passwordToggle) {
  passwordToggle.addEventListener("click", () => {
    const showPassword = passwordInput.type === "password";
    passwordInput.type = showPassword ? "text" : "password";
    passwordToggle.textContent = showPassword ? "隠す" : "表示";
    passwordToggle.setAttribute("aria-pressed", String(showPassword));
  });
}
