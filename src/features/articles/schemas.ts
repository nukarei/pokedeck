import { z } from "zod";
import { categoryFields } from "@/features/articles/constants";

export const createArticleSchema = z.object({
  title: z.string().max(100).optional(),

  category: z.enum([
    "deck_intro",
    "tournament",
    "deck_advice",
    "card_analysis",
    "deck_update",
  ]).optional(),

  deckName: z.string().max(100).optional(),

  deckCode: z.string().max(100).optional(),

  content: z.record(z.string(), z.string()).optional(),
});

export const updateArticleSchema = createArticleSchema;

export const publishArticleSchema = z.object({
  title: z.string({
    error: "記事タイトルを入力してください",
  })
    .trim()
    .min(1, { error: "記事タイトルを入力してください" })
    .max(100, { error: "記事タイトルは100文字以内で入力してください" }),

  category: z.enum([
    "deck_intro",
    "tournament",
    "deck_advice",
    "card_analysis",
    "deck_update",
  ]),

  deckName: z.string({
    error: "デッキ名を入力してください",
  })
    .trim()
    .min(1, { error: "デッキ名を入力してください" })
    .max(100, { error: "デッキ名は100文字以内で入力してください" }),

  deckCode: z.string({
    error: "デッキコードを入力してください",
  })
    .trim()
    .min(1, { error: "デッキコードを入力してください" })
    .max(100, { error: "デッキコードが不正です" }),

  content: z.record(z.string(), z.string()),
})

  .superRefine((values, ctx) => {
    const fields = categoryFields[values.category] ?? [];

    for (const field of fields) {
      if (!field.required) {
        continue;
      }

      const value = values.content[field.name];

      if (!value || !value.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["content", field.name],
          message: `${field.label}を入力してください`,
        });
      }
    }
  });