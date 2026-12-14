# データベース設計書

更新日: 2026-12-04 / 状態: 論理設計完了、実装前

## 構成
Neon PostgreSQL + Drizzle ORM。MVPでは users、accounts、sessions（DBセッション方式の場合）、articles を想定する。NextAuthの認証テーブル構造と必要な追加テーブルは採用版・Adapter・セッション方式に合わせて確定する。

users 1:N articles / users 1:N accounts / users 1:N sessions（採用時）。記事の投稿者情報はusersに分離する。articles.userId = users.id でJOINする。

## users（暫定）
| カラム | 型・用途 |
|---|---|
| id | text想定、主キー（認証構成に合わせる） |
| name | text、表示名 |
| email | text、メールアドレス |
| emailVerified | timestamp、確認日時 |
| image | text、画像URL |

制約、初期値、accounts/sessionsの正確なカラム定義はAuth.js/NextAuthの採用構成確定後。メールアドレスなど非公開情報は記事APIから返さない。

## articles
| カラム | PostgreSQL型 | NOT NULL | デフォルト |
|---|---|---|---|
| id | uuid (PK) | Yes | DB側UUID生成 |
| userId | text想定 (FK → users.id) | Yes | なし |
| title | text | No | NULL |
| category | enum | No | NULL |
| deckName | text | No | NULL |
| deckCode | text | No | NULL |
| content | jsonb | Yes | {} |
| status | enum | Yes | draft |
| createdAt | timestamp | Yes | 現在日時 |
| updatedAt | timestamp | Yes | 現在日時 |
| publishedAt | timestamp | No | NULL |

userIdは必ずusers.idと同じ型にする。IDはDrizzleの uuid(...).primaryKey().defaultRandom() を利用する方針。UUIDだけで認可が不要になるわけではない。DB物理名はsnake_caseを候補とする。timestampのタイムゾーン扱いは実装時に統一する（UTC管理を推奨）。

category: deck_intro / tournament / deck_advice / card_analysis / deck_update
status: draft / published / private

## contentの構造
カテゴリー別入力をJSONBに保存する。例示キー名は暫定で、以下を実装前に統一する。必須・任意の意味はrequirements.mdを正とする。

| カテゴリー | 必須キー案 | 任意キー案 |
|---|---|---|
| deck_intro | background, strategy, matchups | cardReason, rejectedCardReason, other |
| tournament | tournamentName, result, review | deckChoiceReason, matchDetails, improvements, other |
| deck_advice | question | concept, problem, attempts, other |
| card_analysis | cardName | analysis, compatibleCards, testResults, other |
| deck_update | changes | reason, previousDeckCode, feedback, other |

未入力の共通項目はNULL、本文は空オブジェクトを許容する。公開時はカテゴリーに対応するZodスキーマで必要項目を検証する。JSONBのNOT NULLのみではキーや型を保証できない。

## 日時と状態遷移
- 新規作成時: createdAt、updatedAtは現在日時。draftではpublishedAtはNULL。
- 初回公開時: publishedAtに現在日時を設定。直接公開も同様。
- 編集・公開状態変更時: updatedAtをバックエンドで明示更新。defaultNow()は通常のUPDATEで自動的に更新しない。
- published → private → published の再公開では初回publishedAtを保持する方針（暫定）。draftは初回公開前として扱う。具体的な遷移制約を実装時にテストする。

## 取得
公開記事一覧: status = published、publishedAt降順、同日時はid等で順序を固定。必要なカラムのみSELECTしusersをJOIN。20件ずつLIMIT/OFFSET。COUNTは同じフィルタ条件を用いる。マイページはセッション由来のuserIdで絞り込む。

## 実装時の確認
外部キー削除時の扱い（CASCADE等）、インデックス（status・publishedAt、userIdなど）、日時型、公開状態と日時の整合性、競合更新時の扱いは未確定。退会・BAN等の削除方針は管理機能で設計する。いいね・コメント・ブックマーク・タグ等のテーブルは後続段階で追加する。
