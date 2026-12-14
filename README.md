# PokeDeck

ポケモンカードのデッキ紹介や大会の振り返りを、デッキコードと一緒に投稿できる非公式のWebアプリです。カテゴリを選ぶと記事の入力欄が切り替わり、書きかけの記事も下書きとして保存できます。

## できること

- **閲覧**　新着記事から記事の詳細を開き、デッキコードをコピーできます。
- **執筆**　Googleでログインすると、Markdownで本文を書き、プレビューを確認できます。
- **管理**　マイページで自分の記事を下書き・公開済み・非公開に絞り込み、編集、公開、非公開への変更、削除ができます。

## 実装のポイント

| 課題 | 実装 |
| --- | --- |
| 途中まで書いた記事を保存したい | [Zodスキーマ](src/features/articles/schemas.ts)を下書き用と公開用に分け、公開時にはカテゴリごとの必須項目も検証します。 |
| 公開できない理由を確認したい | [APIのエラー処理](src/lib/api-error.ts)で入力エラーを区別し、[マイページ](src/features/articles/components/my-page-client.tsx)の該当記事に修正点を残します。 |
| 記事の表示を統一したい | [カテゴリの配色とアイコン](src/features/articles/category-styles.ts)を一覧カードとバッジで共有しています。 |

## 技術構成

- 画面は Next.js App Router、React、TypeScript、Tailwind CSS で構築
- フォームと通信状態の管理には React Hook Form、TanStack Query を使用
- API は [Hono](src/features/articles/server/route.ts) で実装し、Hono RPC でクライアントと型を共有
- [Auth.js](src/auth.ts) で Google ログインに対応し、[Drizzle ORM](src/db/schema.ts) を通じて Neon PostgreSQL に保存

## ローカルでの起動

Node.js 22 系、npm、開発用の空の Neon データベース、Google OAuth のウェブアプリ用クライアントを用意します。

```sh
npm ci
cp .env.example .env
```

既に `.env` がある場合はコピーを省略してください。Google OAuth の承認済みリダイレクトURIに `http://localhost:3000/api/auth/callback/google` を登録します。

| 環境変数 | 設定する値 |
| --- | --- |
| `DATABASE_URL` | 開発用 Neon データベースの接続文字列 |
| `AUTH_SECRET` | `openssl rand -base64 32` などで生成したランダムな値 |
| `AUTH_GOOGLE_ID` | Google OAuth クライアントID |
| `AUTH_GOOGLE_SECRET` | Google OAuth クライアントシークレット |

`.env` に設定した接続先を確認してから、開発用データベースにテーブルを作成します。最初のコマンドは接続先のスキーマを変更します。

```sh
npx drizzle-kit push
npm run dev
```

[ローカルのトップページ](http://localhost:3000)を開きます。新しいデータベースでは記事が空なので、ログイン後に「新規記事」から下書きを作成してください。

## 開発時のチェック

```sh
npx tsc --noEmit
npm run lint
npm run build
```

## 設計資料

[要件](docs/requirements.md) · [設計](docs/design.md) · [データベース](docs/database.md) · [API](docs/api.md) · [ロードマップ](docs/roadmap.md)

設計資料には開発中の計画も含まれます。
