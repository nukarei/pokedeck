"use client";

import { useGetArticle } from "@/features/articles/api/use-get-article";
import { EditArticleForm } from "./edit-article-form";
import { Loading } from "@/components/loading";
import { ErrorState } from "@/components/error-state";

// propsの型定義
type EditArticleClientProps = {
  articleId: string;
  userId: string;
};

// propsの受け取り
export const EditArticleClient = ({
  articleId,
  userId,
}: EditArticleClientProps) => {

  // 記事データの取得
  const {
    data: article,
    isPending,
    isError,
    refetch,
  } = useGetArticle(articleId);

  // 読み込み中
  if (isPending) {
      return <Loading />;
    }

  // 記事の取得に失敗
  if (isError || !article) {
      return <ErrorState
              title="記事の取得に失敗しました"
              description="もう一度お試しください。"
              onRetry={() => refetch()}
              />
    }

  // 所有者の確認
  if (article.userId !== userId) {
    return <ErrorState title="この記事を編集する権限がありません" />;
  }

  // 編集フォームの表示
  return <EditArticleForm article={article} />;
};
