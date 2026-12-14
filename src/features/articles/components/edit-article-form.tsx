"use client";

import { z } from "zod";

import { Container } from "@/components/container";
import { useUpdateArticle } from "@/features/articles/api/use-update-article";
import { createArticleSchema } from "@/features/articles/schemas";
import { ArticleForm } from "./article-form";

// フォームのデータ型
type FormValues = z.infer<typeof createArticleSchema>;

// propsの型
type EditArticleFormProps = {
  article: {
    id: string;
    title: string | null;
    category: FormValues["category"]|null;
    deckName: string | null;
    deckCode: string | null;
    content: FormValues["content"];
  };
};

export const EditArticleForm = ({
  article,
}: EditArticleFormProps) => {

  const mutation = useUpdateArticle();

  // 既存の記事から初期値を設定
  const defaultValues: FormValues = {
    title: article.title ?? "",
    category: article.category ?? "deck_intro",
    deckName: article.deckName ?? "",
    deckCode: article.deckCode ?? "",
    content: article.content ?? {},
  };

  // 記事更新処理
  const onSubmit = (values: FormValues) => {
    mutation.mutate({
      articleId: article.id,
      values: values,
    });
  };

  return (
    <Container>
      <h1 className="text-2xl font-bold py-8">
        記事を編集する
      </h1>

      <ArticleForm
        defaultValues={defaultValues}
        onSubmit={onSubmit}
        submitLabel="変更を保存"
        isPending={mutation.isPending}
        isError={mutation.isError}
        errorMessage={mutation.error?.message}
      />
    </Container>
  );
};