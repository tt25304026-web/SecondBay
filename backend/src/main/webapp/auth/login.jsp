<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ログイン | SecondBay</title>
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
    <section class="login-story" aria-labelledby="login-story-title">
      <p class="eyebrow"><span class="eyebrow-dot"></span> GOOD THINGS, NEXT OWNER</p>
      <h1 id="login-story-title">好きなものを、<br>次の誰かへ。</h1>
      <p class="login-story-copy">SecondBayで、新しいお気に入りを見つけたり、<br>大切にしてきたものを次の人へつなげましょう。</p>
      <ul class="login-highlights" aria-label="SecondBayの楽しみ方">
        <li>見つける</li><li>つなぐ</li><li>また巡る</li>
      </ul>
      <div class="login-illustration" aria-hidden="true">
        <div class="login-orbit"></div>
        <div class="login-item login-item-one">📚</div>
        <div class="login-item login-item-two">🎧</div>
        <div class="login-item login-item-three">👜</div>
        <span class="login-star login-star-one">✳</span>
        <span class="login-star login-star-two">✦</span>
        <span class="login-sticker">FIND<br>YOUR<br>NEXT</span>
      </div>
      <p class="login-story-foot">いいものを、次の持ち主へ。</p>
    </section>

    <section class="login-panel" aria-labelledby="login-title">
      <div class="login-panel-topline">
        <span class="login-panel-icon" aria-hidden="true">↗</span>
        <span>YOUR SECOND LIFE STARTS HERE</span>
      </div>
      <div class="login-panel-heading">
        <div class="section-kicker">WELCOME BACK</div>
        <h2 id="login-title">ログイン</h2>
        <p>アカウント情報を入力してください。</p>
      </div>

      <c:if test="${param.registered == '1'}">
        <c:choose>
          <c:when test="${param.mail == 'failed'}">
            <p class="login-status text-warning">登録は完了しましたが、確認メールを送信できませんでした。SMTP設定を確認してください。</p>
          </c:when>
          <c:otherwise>
            <p class="login-status text-success">登録が完了しました。登録完了メールをご確認のうえ、ログインしてください。</p>
          </c:otherwise>
        </c:choose>
      </c:if>
      <c:if test="${not empty errorMsg}">
        <p class="login-status text-danger"><c:out value="${errorMsg}"/></p>
      </c:if>

      <form class="login-form" action="${pageContext.request.contextPath}/auth/login" method="post">
        <label for="login-email">メールアドレス</label>
        <input id="login-email" name="email" type="email" class="form-control"
               placeholder="you@example.com" autocomplete="username" required autofocus>

        <div class="password-label-row">
          <label for="login-password">パスワード</label>
        </div>
        <div class="password-field">
          <input id="login-password" name="password" type="password" class="form-control"
                 placeholder="パスワードを入力" autocomplete="current-password" required>
          <button class="password-toggle" id="toggle-password" type="button"
                  aria-controls="login-password" aria-pressed="false">表示</button>
        </div>
        <button class="login-submit btn btn-success" type="submit">ログイン <span aria-hidden="true">→</span></button>
      </form>

      <p class="login-status">アカウントをお持ちでない方は
        <a href="${pageContext.request.contextPath}/auth/register">新規登録</a>
      </p>
    </section>
  </main>

  <footer class="login-footer">
    <span>© 2026 SecondBay</span>
    <span>SECURE SIGN IN EXPERIENCE</span>
  </footer>
</body>
</html>
