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
4. ビルドします。

```bat
cd C:\SecondBay\backend
mvn clean package
```

生成された `backend\target\secondbay.war` をTomcatの `webapps` に配置します。
