const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");
const passwordInput = document.getElementById("login-password");
const passwordToggle = document.getElementById("toggle-password");
const emailInput = document.getElementById("login-email");

passwordToggle.addEventListener("click", () => {
  const showPassword = passwordInput.type === "password";
  passwordInput.type = showPassword ? "text" : "password";
  passwordToggle.textContent = showPassword ? "隠す" : "表示";
  passwordToggle.setAttribute("aria-pressed", String(showPassword));
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!loginForm.reportValidity()) return;

  sessionStorage.setItem("secondbay-demo-auth", "true");
  sessionStorage.setItem("secondbay-demo-email", emailInput.value.trim().toLowerCase());
  loginStatus.textContent = "ログインしました。メイン画面へ移動します。";
  window.location.replace("index.html");
});
