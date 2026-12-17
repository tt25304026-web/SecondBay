# SecondBay

## 1. 概要

SecondBayは、使わなくなったものを次の持ち主へつなぐフリーマーケットWebアプリです。商品を探す・お気に入りに登録する・出品するという基本的な利用体験に加え、プロフィールや取引画面を用意しています。

### 主な機能

- 商品一覧、キーワード検索、カテゴリ絞り込み、価格順の並べ替え
- 商品詳細、お気に入り登録、デモ出品
- マイページ（プロフィール・お届け先・出品商品・評価）
- 注文履歴（購入／出品取引、注文ステータス履歴）
- 商品ごとのメッセージ画面
- 管理者向け通報確認・対応状況の更新

現在はフロントエンドのデモです。ログイン・購入・出品などの本番用バックエンド処理とMySQL接続は未実装です。プロフィールやお届け先、メッセージ、通報対応の一部はブラウザー内に保存されます。

### デモアカウント

ログイン画面では、有効なメールアドレスと空でないパスワードを入力するとログインできます（デモ認証）。次のメールアドレスでサンプル表示を確認できます。

| 画面・データ | メールアドレス |
|---|---|
| 購入者（購入履歴・住所・メッセージ） | `buyer@secondbay.test` |
| 出品者（出品商品・販売取引・メッセージ） | `seller@secondbay.test` |
| 管理者（通報管理） | `admin@secondbay.test` |

デモ画面の認証は本番利用向けではありません。パスワード認証や権限管理はサーバー側で実装する必要があります。

## 2. 開発環境・技術スタック

| 項目 | 内容 |
|---|---|
| フロントエンド | HTML5、CSS3、JavaScript |
| UIライブラリ | Bootstrap 5.3.3 |
| パッケージ管理 | Node.js LTS、npm |
| バックエンド | 未実装（今後対応予定） |
| データベース | MySQL向けの`database/schema.sql`、`database/seed.sql`を用意。アプリからの接続は未実装 |
| ローカルWebサーバー | Python標準の`http.server` |
| 公開環境 | 未定 |
| バージョン管理 | Git、GitHub |
| AI共創パートナー | GitHub Copilot |

Angular CLI 22.3.2は将来の検討用に開発環境へグローバルインストールされていますが、このリポジトリでは使用していません。Angularはフロントエンド用フレームワークであり、バックエンド機能は提供しません。

## 3. ディレクトリ構成・起動手順

### ディレクトリ構成

```text
SecondBay/
├─ assets/                 # ロゴなどの静的アセット
├─ backend/                # 将来のバックエンド用フォルダー（現在は空）
│  ├─ api/
│  ├─ auth/
│  ├─ common/
│  ├─ config/
│  ├─ models/
│  └─ services/
├─ database/
│  ├─ migrations/          # 将来のマイグレーション用（現在は空）
│  ├─ seeds/               # 将来のシード管理用（現在は空）
│  ├─ schema.sql           # MySQLテーブル定義
│  ├─ seed.sql             # デモデータ
│  └─ SecondBay_テーブル定義書.xlsx
├─ docs/                   # セットアップ資料・プロジェクト資料
├─ frontend/
│  ├─ pages/               # index、login、profile、orders、messages、reports
│  ├─ scripts/             # ページごとのJavaScript
│  └─ styles/              # 共通スタイル
├─ uploads/                # 商品画像・プロフィール画像用（現在は空）
├─ package.json            # Bootstrap依存関係
└─ package-lock.json
```

### 起動手順（Windows PowerShell）

1. Node.js LTSとPythonを用意します。Node.jsをまだインストールしていない場合：

   ```powershell
   winget install --id OpenJS.NodeJS.LTS --exact
   ```

   インストール後、PowerShellを開き直します。

2. リポジトリを取得し、プロジェクトフォルダーへ移動します。

   ```powershell
   git clone https://github.com/tt25304026-web/SecondBay.git
   cd SecondBay
   ```

3. Bootstrapを含む依存関係を復元します。

   ```powershell
   npm ci
   ```

4. プロジェクトのルートフォルダーで静的Webサーバーを起動します。

   ```powershell
   python -m http.server 8000
   ```

5. ブラウザーでログイン画面を開きます。

   ```text
   http://localhost:8000/frontend/pages/login.html
   ```

サーバーを終了するには、起動したPowerShellで`Ctrl+C`を押します。`node_modules/`はGit管理対象外で、`npm ci`で復元します。

### データベース

`database/schema.sql`にはユーザー、カテゴリ、住所、商品、お気に入り、会話、メッセージ、注文、評価、通報などのテーブル定義があります。現状の画面はこのSQLへ接続していません。スキーマの詳細は`database/SecondBay_テーブル定義書.xlsx`を参照してください。

## 4. 制作者

SecondBay制作チーム：所属・班・メンバー名を記入してください。
