# SecondBay 認証バックエンド

Galaxy認証サンプルをSecondBayのMySQLスキーマに統合したTomcat 10.1向けWARです。

## 構成

- `/auth/login`
- `/auth/register`
- `/auth/logout`
- bcryptによるパスワード保存
- セッション固定攻撃対策
- ログイン済みユーザーのみフロントエンドページへアクセス可能

## 設定

1. `backend/src/main/webapp/META-INF/context.xml` のDB接続情報を環境に合わせます。
2. MySQLで `database/schema.sql` を実行します。
3. 必要なら `database/seed.sql` を実行します。
4. Tomcat実行環境にメール送信用の環境変数を設定します。

```text
SMTP_USER=送信元のメールアドレス
SMTP_PASSWORD=SMTPのパスワード（Gmailの場合はアプリパスワード）
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_FROM=送信元として表示するメールアドレス（省略時はSMTP_USER）
```

`SMTP_HOST`と`SMTP_PORT`は省略するとGmailのSMTP（STARTTLS、587番）を使います。資格情報はソースコードやGitに登録せず、Tomcatが起動時に読み込む環境変数として設定してください。環境変数を変更した場合はTomcatを再起動します。
登録情報の保存後に確認メールを送信します。メール送信に失敗しても登録は維持し、ログイン画面にメール未送信を表示します。詳しい理由はTomcatログに記録されます。

5. ビルドします。

```bat
cd C:\SecondBay\backend
mvn clean package
```

生成された `backend\target\secondbay.war` をTomcatの `webapps` に配置します。
