const passwordInput =
  document.getElementById("login-password") || document.getElementById("register-password");
const passwordToggle = document.getElementById("toggle-password");
const authForm = document.querySelector(".login-form");
const authStatus =
  document.getElementById("auth-form-status") || document.getElementById("login-status");

if (passwordInput && passwordToggle) {
  passwordToggle.addEventListener("click", () => {
    const showPassword = passwordInput.type === "password";
    passwordInput.type = showPassword ? "text" : "password";
    passwordToggle.textContent = showPassword ? "隠す" : "表示";
    passwordToggle.setAttribute("aria-pressed", String(showPassword));
  });
}

if (authForm && window.location.protocol === "file:") {
  authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (authStatus) {
      authStatus.textContent =
        "この画面をファイルから直接開いているため登録できません。TomcatでSecondBayを起動し、http://localhost:8080/secondbay/auth/register からアクセスしてください。";
    }
  });
}
