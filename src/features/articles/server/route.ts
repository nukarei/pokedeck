import { Hono } from "hono";
import { eq, desc, and } from "drizzle-orm";
import { zValidator } from "@hono/zod-validator";

import { db } from "@/db";
import { articles, users } from "@/db/schema";
import { sessionMiddleware } from "@/features/auth/server/middleware";
import { z } from "zod";
import { or } from "drizzle-orm";
import { auth } from "@/auth";
import {
  createArticleSchema,
  updateArticleSchema,
  publishArticleSchema,
} from "@/features/articles/schemas";

const app = new Hono()
  .use("*", async (c, next) => {
    c.header("Cache-Control", "no-store");
    await next();
  })


  // 記事一覧取得API
  .get("/", async (c) => {
    const result = await db
      .select({
        id: articles.id,
        title: articles.title,
        authorName: users.name,
        category: articles.category,
      })
      .from(articles)
      .innerJoin(users, eq(articles.userId, users.id))
      .where(eq(articles.status, "published"))
      .orderBy(desc(articles.createdAt));

    const formattedArticles = result.map((article) => ({
      id: article.id,
      title: article.title ?? "タイトルなし",
      authorName: article.authorName ?? "名無し",
      category: article.category
    }));

    return c.json({
      data: formattedArticles,
    });
  })

  // 記事新規作成API
  .post(
    "/",
    sessionMiddleware,
    zValidator("json", createArticleSchema),
    async (c) => {
      const userId = c.get("userId");
      const values = c.req.valid("json");

      const [article] = await db
        .insert(articles)
        .values({
          ...values,
          userId: userId,
          status: "draft",
        })
        .returning();

      return c.json({ data: article }, 201);
    }
  )

  // 自分の記事一覧取得API
  .get("/me", sessionMiddleware, async (c) => {
    const userId = c.get("userId");

    const result = await db
      .select({
        id: articles.id,
        title: articles.title,
        category: articles.category,
        deckName: articles.deckName,
        status: articles.status,
        createdAt: articles.createdAt,
        updatedAt: articles.updatedAt,
      })
      .from(articles)
      .where(eq(articles.userId, userId))
      .orderBy(desc(articles.updatedAt));

    return c.json({ data: result });
  })

  // 記事詳細取得API
  .get("/:articleId", async (c) => {
    const articleId = c.req.param("articleId");

    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(articleId)) {
      return c.json({ error: "記事IDが不正です" }, 400);
    }

    const session = await auth();

    const userId = session?.user?.id;

    const [article] = await db
      .select({
        id: articles.id,
        title: articles.title,
        authorName: users.name,
        category: articles.category,
        deckName: articles.deckName,
        deckCode: articles.deckCode,
        content: articles.content,
        createdAt: articles.createdAt,
        userId: articles.userId,
      })
      .from(articles)
      .innerJoin(users, eq(articles.userId, users.id))
      .where(
        and(
          eq(articles.id, articleId),
          userId
            ? or(
                eq(articles.status, "published"),
                eq(articles.userId, userId)
             )
            : eq(articles.status, "published")
        )
      )
      .limit(1);

    if (!article) {
      return c.json({ error: "記事が見つかりません" }, 404);
    }

    return c.json({ data: article }, 200);
  })

  // 記事編集API
  .patch(
  "/:articleId",
  sessionMiddleware,
  zValidator("json", updateArticleSchema),
  async (c) => {
    const articleId = c.req.param("articleId");

    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(articleId)) {
      return c.json({ error: "記事IDが不正です" }, 400);
    }

    const userId = c.get("userId");
    const values = c.req.valid("json");

    // ④ DBから既存の記事を取得
    const [existingArticle] = await db
      .select()
      .from(articles)
      .where(
        and(
          eq(articles.id, articleId),
          eq(articles.userId, userId)
        )
      )
      .limit(1);

    if (!existingArticle) {
      return c.json(
        { error: "記事が見つかりません" },
        404
      );
    }

    // ⑤ 既存の記事と更新内容を合体
    const mergedArticle = {
      ...existingArticle,
      ...values,
    };

    // ⑥ 公開済みなら公開条件を検証
    if (existingArticle.status === "published") {
      const result = publishArticleSchema.safeParse(mergedArticle);

      if (!result.success) {
        return c.json(
          {
            error: "必須項目を入力してください",
            issues: result.error.issues,
          },
          400
        );
      }
    }

    // ⑦ DBを更新
    const [article] = await db
      .update(articles)
      .set({
        ...values,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(articles.id, articleId),
          eq(articles.userId, userId),
          eq(articles.status, existingArticle.status),
          eq(articles.updatedAt, existingArticle.updatedAt)
        )
      )
      .returning();

    if (!article) {
      return c.json(
        { error: "記事の状態が変更されました" },
        409
      );
    }

    // ⑧ 更新結果を返す
    return c.json({ data: article }, 200);
  }
)

  // 記事削除API
  .delete("/:articleId", sessionMiddleware, async (c) => {
    const articleId = c.req.param("articleId");

    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(articleId)) {
      return c.json({ error: "記事IDが不正です" }, 400);
    }

    const userId = c.get("userId");

    const [deletedArticle] = await db
      .delete(articles)
      .where(
        and(
          eq(articles.userId, userId),
          eq(articles.id, articleId)
        )
      )
      .returning();

    if (!deletedArticle) {
      return c.json({ error: "記事が見つかりません" }, 404);
    }

    return c.json({ data: deletedArticle }, 200);
  })

  .patch(
    "/:articleId/publish",
    sessionMiddleware,
    async (c) => {
      const articleId = c.req.param("articleId");
      const userId = c.get("userId");

      // ここから公開処理
      if (!z.string().uuid().safeParse(articleId).success) {
        return c.json({ error: "記事IDが不正です" }, 400);
      }

      const [article] = await db
        .select()
        .from(articles)
        .where(
          and(
            eq(articles.id, articleId),
            eq(articles.userId, userId),
            or(
              eq(articles.status, "draft"),
              eq(articles.status, "private")
            )
          )
        )
        .limit(1);

      if (!article) {
        return c.json(
          { error: "記事が見つかりません" },
          404
        );
      }

      const result = publishArticleSchema.safeParse(article);

      if (!result.success) {
        return c.json(
          {
            error: "必須項目を入力してください",
            issues: result.error.issues,
          },
          400
        );
      }

      const [publishedArticle] = await db
        .update(articles)
        .set({
          ...result.data,
          status: "published",
          publishedAt: article.publishedAt ?? new Date(),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(articles.id, articleId),
            eq(articles.userId, userId),
            eq(articles.status, article.status),
            eq(articles.updatedAt, article.updatedAt)
          )
        )
        .returning();

        if (!publishedArticle) {
          return c.json(
            { error: "記事の状態が変更されました" },
            409
          );
        }

        return c.json({ data: publishedArticle }, 200);

    }

    
  )

  .patch(
  "/:articleId/unpublish",
  sessionMiddleware,
  async (c) => {
    const articleId = c.req.param("articleId");
    const userId = c.get("userId");

    // 記事IDの検証
    if (!z.string().uuid().safeParse(articleId).success) {
      return c.json(
        { error: "記事IDが不正です" },
        400
      );
    }

    // 公開済みの記事を非公開にする
    const [article] = await db
      .update(articles)
      .set({
        status: "private",
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(articles.id, articleId),
          eq(articles.userId, userId),
          eq(articles.status, "published")
        )
      )
      .returning();

    if (!article) {
      return c.json(
        { error: "公開済みの記事が見つかりません" },
        404
      );
    }

    return c.json({ data: article }, 200);
  }
);

export default app;