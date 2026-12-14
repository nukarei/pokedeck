"use client";

import { useParams } from "next/navigation";

import { Container } from "@/components/container";
import { useGetArticle } from "@/features/articles/api/use-get-article";
import {
  categoryLabels,
  categoryFields
} from "@/features/articles/constants";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { DeckCode } from "@/features/articles/components/deck-code";
import { Loading } from "@/components/loading";
import { ErrorState } from "@/components/error-state";

export default function ArticleDetailPage() {
  // URLから記事IDを取得する
  const { articleId } = useParams<{ articleId: string }>();

  // 記事データと取得状態を取得する
  const { data: article, isPending, isError, refetch } =
    useGetArticle(articleId);

  // ローディング処理
  if (isPending) {
      return <Loading />;
    }

  // エラー処理
  if (isError || !article) {
      return <ErrorState
              title="記事の取得に失敗しました"
              description="もう一度お試しください。"
              onRetry={() => refetch()}
              />
    }

  const fields = article.category
    ? categoryFields[article.category] ?? []
    : [];

  return (
    <Container>
      <div className="flex flex-col gap-4 py-8">
        <h1 className="text-2xl font-bold">
          {article.title ?? "タイトルなし"}
        </h1>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          {article.authorName ?? "名無し"}
        </p>

        <p className="text-sm">
          {article.category
            ? categoryLabels[article.category] ?? "未分類"
            : "未分類"}
        </p>

        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">デッキ名</h2>
          <p>{article.deckName ?? "未設定"}</p>
        </div>

        <DeckCode deckCode={article.deckCode} />

        {fields.map((field) => (
          <section
            key={field.name}
            className="flex flex-col gap-2"
          >
            <h2 className="text-xl font-bold">
              {field.label}
            </h2>

            <MarkdownRenderer
              content={article.content[field.name] ?? ""}
            />
          </section>
        ))}
      </div>
    </Container>
  );
}
