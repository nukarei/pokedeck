# API仕様書

更新日: 2026-12-04 / 状態: 基本仕様確定、実装前

## 共通ルール
Hono REST API / JSON / Hono RPC Client / React Query。GET取得、POST作成、PATCH更新、DELETE削除。公開記事一覧と自分の記事一覧は別APIとする。クエリパラメータは検索・絞り込み・ページネーション用。セッションからユーザーIDを取り、入力された投稿者IDは信用しない。

| Method | Path | 認証 | 成功 |
|---|---|---|---|
| GET | /api/articles | 不要 | 200 |
| GET | /api/articles/me | 必須 | 200 |
| GET | /api/articles/:articleId | 公開状態による | 200 |
| POST | /api/articles | 必須 | 201 |
| PATCH | /api/articles/:articleId | 所有者のみ | 200 |
| DELETE | /api/articles/:articleId | 所有者のみ | 200 |
| GET | /api/authentication/current | セッション確認 | 200（認証済み） |

NextAuthのGoogle認証エンドポイントは別途採用版に従って設定する。/me が動的な :articleId ルートに誤って一致しないようルート順序を確認する。articleIdはUUIDとして検証する。

## GET /api/articles
公開済みのみ。新着順（初回公開日時降順、同日時はID等で固定）。usersとJOINして必要情報を取得する。初期値 page=1、limit=20（許容範囲・上限は未決定）。OFFSET = (page - 1) * limit。SELECTとCOUNTに同一条件を指定する。ページ番号方式のレスポンス:

```json
{
  "data": [
    {
      "id": "記事のUUID",
      "title": "ドラパルトexの構築考察",
      "category": "deck_intro",
      "deckName": "ドラパルトex",
      "publishedAt": "2026-12-03T10:00:00Z",
      "user": { "id": "user-123", "name": "プレイヤーA", "image": null }
    }
  ],
  "pagination": { "page": 1, "limit": 20, "totalCount": 87, "totalPages": 5 }
}
```
例示データは簡略化。投稿者IDはuser.idに含める。userIdをトップレベルにも返す必要があるかは実装時に確認する。本文、デッキコード、非公開ユーザー情報は返さない。totalPages = Math.ceil(totalCount / limit)。0件時の表示や範囲外ページの扱いは実装時に確定する。将来は無限スクロール、必要に応じカーソル方式へ移行する。

## GET /api/articles/me
ログイン必須。自分の記事のみ取得しdraft/published/privateを含める。マイページのタブで状態を区別できるようstatusを含める。タイトル等がNULLでも扱えること。取得件数・並び順・状態フィルタの具体的な契約は未確定（更新日時降順を候補とする）。他人の記事を返さない。

## GET /api/articles/:articleId
公開記事は全員、下書き・非公開は所有者のみ。不存在・閲覧権限なしは同じ404（存在を知らせない）。記事全カラム相当と必要な投稿者情報（id/name/image）を返す方針。メールアドレス等は除外。非公開データの共有キャッシュ混入を防ぐ。所有者用の編集UI表示だけでなくAPIで認可する。

## POST /api/articles
認証、Zod検証、セッションから投稿者ID、INSERT、201で作成した記事を返す。idはDBで生成。入力例（デッキコードは架空）:

```json
{
  "title": "ドラパルトexの構築考察",
  "category": "deck_intro",
  "deckName": "ドラパルトex",
  "deckCode": "ABC-DEF-GHI",
  "content": {
    "background": "安定性を重視した構築です。",
    "strategy": "序盤に盤面を整えます。",
    "matchups": "〇〇対面が得意です。"
  },
  "status": "published"
}
```
新規作成はdraftまたはpublished。下書き保存では必須の未入力を許容、公開は共通・カテゴリー別必須をすべて検証。id、userId、createdAt、updatedAt、publishedAtはサーバー/DB管理。

## PATCH /api/articles/:articleId
認証、所有者確認、入力検証、UPDATE。リクエストと既存データを合わせた更新後の状態で公開条件を検証する。未指定項目を誤って消さない。contentの部分更新/全置換の厳密な仕様は実装時に決定する。updatedAtを明示更新、初回公開時publishedAt設定。再公開時は初回日時保持（暫定）。所有者IDの変更は不可。所有者条件を更新クエリにも含めることを推奨。

## DELETE /api/articles/:articleId
認証と所有者確認後に削除、200を返す。具体的な成功JSONは未確定。所有者条件を削除クエリにも含めることを推奨。

## GET /api/authentication/current
現在のユーザー情報を返す。未ログイン時は401とする方針。画面に必要な情報だけを返す。

## エラー仕様
MVP: コード＋メッセージ。将来、必要に応じてdetails（field/message）を追加。

```json
{"error":{"code":"VALIDATION_ERROR","message":"入力内容に誤りがあります"}}
```

| HTTP | 独自コード例 | 意味 |
|---|---|---|
| 400 | VALIDATION_ERROR | 入力不正 |
| 401 | UNAUTHORIZED | 未認証 |
| 403 | FORBIDDEN | 操作権限なし |
| 404 | ARTICLE_NOT_FOUND | 不存在または閲覧不可 |
| 500 | INTERNAL_SERVER_ERROR | サーバー内部エラー |

記事詳細は非公開の存在を秘匿するため404に統一。更新・削除の他人所有記事は以前の案では403だが、非公開記事の存在秘匿との整合のため、非公開の他人記事も404に統一するか実装前に確認する。エラー応答に内部例外や秘密情報を含めない。React Query側はHTTP失敗時に適切にエラーとして扱う。
