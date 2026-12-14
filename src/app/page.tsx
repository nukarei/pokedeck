"use client";

import { Container } from "@/components/container";
import { ArticleCard } from "@/features/articles/components/article-card";
import { useGetArticles } from "@/features/articles/api/use-get-articles";
import { Loading } from "@/components/loading";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";

export default function Home() {

  // ① useGetArticlesから記事と取得状態を取得する
  const {data: articles, isPending, isError, refetch} = useGetArticles();

  // ② 読み込み中の処理
  if (isPending) {
    return <Loading />;
  }

  // ③ エラー時の処理
  if (isError) {
    return <ErrorState
            title="記事の取得に失敗しました"
            description="もう一度お試しください。"
            onRetry={() => refetch()}
            />
  }

  return (
    <Container>
      <h1 className="py-16 text-2xl font-bold">
        新着記事
      </h1>

      {!articles || articles.length === 0 ? (
        <EmptyState
          title="記事がまだありません"
          description="最初の記事を投稿しましょう。"
          actionLabel="記事を作成する"
          actionHref="/articles/new"
        />
      ) : (
      <div className="flex flex-col gap-8">
        {articles.map((article) => (
        <ArticleCard
          key={article.id}
          id={article.id}
          title={article.title}
          authorName={article.authorName}
          category={article.category}
        />
      ))}
      </div>
      )}
    </Container>
  );
}

