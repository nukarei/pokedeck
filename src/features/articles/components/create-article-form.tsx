"use client";

import { z } from "zod";

import { Container } from "@/components/container";
import { useCreateArticle } from "@/features/articles/api/use-create-article";
import { createArticleSchema } from "@/features/articles/schemas";
import { ArticleForm } from "./article-form";

// ① フォームのデータ型
type FormValues = z.infer<typeof createArticleSchema>;

export const CreateArticleForm = () => {

  // ② 記事作成用のカスタムフック
  const mutation = useCreateArticle();

  // ③ フォームの初期値
  const defaultValues: FormValues = {
    title: "",
    category: "deck_intro",
    deckName: "",
    deckCode: "",
    content: {},
  };

  // ④ 記事作成処理
  const onSubmit = (values: FormValues) => {
    mutation.mutate(values);
  };

  // ⑤ 共通フォームの呼び出し
  return (
    <Container>
      <h1 className="text-2xl font-bold py-8">
        記事を作成する
      </h1>

      <ArticleForm
        defaultValues={defaultValues}
        onSubmit={onSubmit}
        submitLabel="下書き保存"
        isPending={mutation.isPending}
        isError={mutation.isError}
        errorMessage={mutation.error?.message}
      />
    </Container>
  );
};