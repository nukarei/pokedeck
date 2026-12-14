# 基本設計書

更新日: 2026-12-04 / 状態: 実装前

## 技術構成
Windows + Ubuntu (WSL) + VS Code。新規Next.jsプロジェクトを作成し、既存の ~/projects/techshare を参考にする（複製しない）。仮プロジェクト名 pokeca-share。Next.jsの具体的なバージョンは環境確認・サポート状況確認後に確定する。

- UI: Next.js App Router、React、TypeScript、Tailwind CSS、shadcn/ui
- フォーム: React Hook Form、Zod
- モーダル状態: Zustand
- API通信・データ管理: Hono RPC Client、React Query
- サーバー: Hono、NextAuth (Google OAuth)、Zod
- DB: Neon (PostgreSQL)、Drizzle ORM
- 学習方針: エンジニア育成モード。役割→コード→実行順序を理解し、自力実装を優先する。

## 画面・URL
| URL | 内容 | アクセス |
|---|---|---|
| / | 公開記事一覧 | 全員 |
| /articles/[articleId] | 記事詳細・所有者のプレビュー | 公開記事は全員、未公開記事は本人 |
| /articles/new | 記事作成 | ログイン必須 |
| /articles/[articleId]/edit | 記事編集 | 所有者のみ |
| /mypage | 自分の記事管理 | ログイン必須 |

一覧は右側にサムネイルを置くリスト型。初期はカテゴリー既定画像、将来は投稿者が画像を指定可能にし、未指定なら既定画像。詳細はデッキ情報（デッキ名・コード・コピー等）を上部に表示し、将来PCでは右側に固定、スマホでは上部。作成・編集は別URLだがArticleFormを共用しpropsで初期値などを切り替える。全項目を1ページに表示する。マイページは全件・公開・下書き・非公開のタブ、必要に応じ将来サイドメニュー。ヘッダーはロゴ・ログイン/アバター・投稿ボタンを基本とし、将来スマホに下部ナビゲーション。ログインモーダルはZustandとshadcn/ui Dialog、削除は確認ダイアログ。

一覧は20件/ページのページ番号方式（初期設計値）。将来無限スクロールに変更。ローディング、空一覧、エラー状態を考慮する。プレビューは所有者だけが閲覧できる詳細画面を使う案であり、専用画面の要否は実装時に確認する。

## ディレクトリ方針
機能単位で分割し、機能内を役割単位で整理する。以下は構成案であり、実際のファイルは実装時に追加する。

```
src/
  app/
    page.tsx
    layout.tsx
    articles/[articleId]/page.tsx
    articles/[articleId]/edit/page.tsx
    articles/new/page.tsx
    mypage/page.tsx
    api/[[...route]]/route.ts
  components/
    ui/
  features/
    auth/
      components/
      api/
      server/
    articles/
      components/
      api/
      server/
      schemas.ts
  db/
    index.ts
    schema.ts
  lib/
  auth.ts
```
認証専用のNextAuthルートは採用バージョンの仕様に従って追加する。Honoのルーターは /api を基点に組み立てる。

## データの流れ
React → React Query/Hono RPC Client → HTTP → Next.js Route Handler → Hono → 認証/認可・Zod → Drizzle ORM → Neon。結果はHonoからJSONで返し、React Queryが管理しReactが表示する。DB・認証の秘密情報はサーバー内に限定。ユーザーIDはセッションから取得し、クライアント入力を信用しない。

画面URL（例: /articles/[articleId]）とAPI URL（/api/articles/:articleId）は別物。ブラウザの非表示処理だけでアクセスを制限せずサーバー側で認可する。

## 未決定事項
サービス名、細かな画面デザイン、ライブラリの版・互換性、公式デッキURL、フォーム文字数上限、公開環境のホスティング先、プレビューのUI詳細。既存教材のコードをそのまま前提にせず、採用版の仕様を確認する。
