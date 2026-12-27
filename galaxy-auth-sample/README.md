# 登録・ログイン サンプル（Galaxy_bbs から抜粋）

Galaxy_bbs の登録とログインだけを取り出したサンプルです。既存プロジェクトは変更していません。

## 構成

```
src/sample/auth/
  User.java            ユーザー情報
  PasswordHasher.java  bcrypt によるハッシュ化・照合
  UserRepository.java  users テーブルの検索・追加（JNDI の DataSource を使用）
  Mailer.java          Gmail SMTP で歓迎メールを送信
  AuthServlet.java     /auth/login, /auth/register, /auth/logout
webapp/auth/
  login.jsp
  register.jsp
```

## 必要なもの

- Tomcat 10.1 以降（Jakarta EE 10 / Servlet 6）、Java 17 以降
- jakarta.mail（Jakarta Mail 2.x）
- jbcrypt 0.4（`org.mindrot:jbcrypt:0.4`）
- JSTL（`jakarta.tags.core` を使う JSP 用）
- Oracle JDBC（`ojdbc8.jar`）。別の DB を使う場合は `UserRepository` の SQL と JDBC ドライバを変えてください
- 上記の jar はすべて `WEB-INF/lib` に置きます

## 設定

### 1. DataSource（META-INF/context.xml）

```xml
<Context>
  <Resource name="jdbc/GalaxyBBS" auth="Container" type="javax.sql.DataSource"
            driverClassName="oracle.jdbc.OracleDriver"
            url="jdbc:oracle:thin:@localhost:1521/XEPDB1"
            username="YOUR_DB_USER" password="YOUR_DB_PASSWORD"
            maxTotal="20" maxIdle="5" />
</Context>
```

### 2. SMTP（環境変数）

```bat
set SMTP_USER=your_account@gmail.com
set SMTP_PASSWORD=your_gmail_app_password
```

Gmail の通常のパスワードではなく、2段階認証を有効にして作成した「アプリパスワード」を使ってください。

### 3. テーブル

`users` テーブルには `id`（自動採番）、`username`、`password`、`email` が必要です。元プロジェクトの `SQL` フォルダにある DDL を使ってください。

## 元の Galaxy_bbs からの変更点

| 項目 | 元のコード | このサンプル |
|---|---|---|
| パスワード保存 | 平文で保存 | bcrypt でハッシュ化して保存 |
| パスワード照合 | 平文の `equals` | `BCrypt.checkpw` |
| DB エラー | `printStackTrace` で握りつぶし、メールは送られる | 例外を上に投げ、エラー画面を表示。メールは送らない |
| 登録後のメール失敗 | 例外なし（メール送信は握りつぶし） | ログを残すが、登録は成功扱い |
| パスワードの前後の空白 | trim する | trim しない |
| パスワードの長さ | チェックなし | 8文字以上 |
| ログイン後のセッション | `changeSessionId()` | 同じ（セッション固定攻撃対策） |

## 既存ユーザーの注意（重要）

元の DB に保存されている既存ユーザーのパスワードは平文です。bcrypt のハッシュに変わったこのサンプルでは、そのままではログインできません。対応は次のどちらかです。

1. **移行期間を設ける**: `PasswordHasher.verify` で、保存値が `$2` で始まらない場合だけ平文として比較し、一致したらその場で bcrypt に更新して保存する。移行が終わったら平文の比較を削除する。
2. **全員にパスワード再設定を依頼する**: 新しい環境では新規テーブルを使う。

## 省略したもの

元プロジェクトにある次の機能は、登録・ログインの範囲外として含めていません。

- CSRF トークン（`CsrfFilter` / `CsrfUtil`）
- ログイン試行の回数制限（`RateLimiter`）
- パスワード再設定（`forgot-password` / `reset-password`）

本番で使う場合は CSRF 対策とレート制限を追加してください。

## 動作確認

このサンプルはコンパイルしていません。依存 jar が手元にないためです。Tomcat の `webapps` に置き、`WEB-INF/classes` へコンパイルしてから起動し、`/auth/register` で登録、`/auth/login` でログインして確認してください。
