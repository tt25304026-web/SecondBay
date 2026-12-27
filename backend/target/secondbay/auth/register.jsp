<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>新規登録 | SecondBay</title>
  <link href="${pageContext.request.contextPath}/node_modules/bootstrap/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/frontend/styles/styles.css?v=20261227-navy-lime">
  <script src="${pageContext.request.contextPath}/frontend/scripts/login.js" defer></script>
</head>
<body class="login-page">
  <header class="login-header">
    <a class="brand" href="${pageContext.request.contextPath}/auth/login" aria-label="SecondBay ログイン">
      <img class="brand-logo" src="${pageContext.request.contextPath}/assets/secondbay-logo.svg?v=navy-lime-logo-2" alt="">
    </a>
    <span class="login-header-note">MEMBERS AREA</span>
  </header>

  <main class="login-layout">
    <section class="login-story" aria-labelledby="register-story-title">
      <p class="eyebrow"><span class="eyebrow-dot"></span> GOOD THINGS, NEXT OWNER</p>
      <h1 id="register-story-title">次の持ち主へ、<br>つないでみよう。</h1>
      <p class="login-story-copy">SecondBayのアカウントを作成して、<br>見つける・つなぐ・また巡る体験を始めましょう。</p>
    </section>

    <section class="login-panel" aria-labelledby="register-title">
      <div class="login-panel-topline">
        <span class="login-panel-icon" aria-hidden="true">↗</span>
        <span>YOUR SECOND LIFE STARTS HERE</span>
      </div>
      <div class="login-panel-heading">
        <div class="section-kicker">CREATE ACCOUNT</div>
        <h2 id="register-title">新規登録</h2>
        <p>アカウント情報を入力してください。</p>
      </div>

      <c:if test="${not empty errorMsg}">
        <p class="login-status text-danger"><c:out value="${errorMsg}"/></p>
      </c:if>

      <form class="login-form" action="${pageContext.request.contextPath}/auth/register" method="post">
        <label for="register-email">メールアドレス</label>
        <input id="register-email" name="email" type="email" class="form-control"
               placeholder="you@example.com" autocomplete="email" required autofocus>

        <label for="register-name">表示名</label>
        <input id="register-name" name="displayName" type="text" class="form-control"
               maxlength="50" placeholder="SecondBayユーザー" autocomplete="nickname" required>

        <div class="password-label-row">
          <label for="register-password">パスワード（8文字以上）</label>
        </div>
        <div class="password-field">
          <input id="register-password" name="password" type="password" class="form-control"
                 minlength="8" placeholder="8文字以上" autocomplete="new-password" required>
          <button class="password-toggle" id="toggle-password" type="button"
                  aria-controls="register-password" aria-pressed="false">表示</button>
        </div>
        <button class="login-submit btn btn-success" type="submit">アカウントを作成 <span aria-hidden="true">→</span></button>
      </form>

      <p class="login-status">すでにアカウントをお持ちの方は
        <a href="${pageContext.request.contextPath}/auth/login">ログイン</a>
      </p>
    </section>
  </main>

  <footer class="login-footer">
    <span>© 2026 SecondBay</span>
    <span>SECURE SIGN IN EXPERIENCE</span>
  </footer>
</body>
</html>
