import { auth } from "@/auth";
import { redirect } from "next/navigation";

import { EditArticleClient } from "@/features/articles/components/edit-article-client";

// ① propsの型定義
type EditArticlePageProps = {
  params: Promise<{
    articleId: string;
  }>;
};

export default async function EditArticlePage({
  params,
}: EditArticlePageProps) {

  // ③ ログイン状態の確認
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  // ⑤ URLから記事IDを取得
  const { articleId } = await params;

  // ⑥ Client Componentにデータを渡す
  return (
    <EditArticleClient
      articleId={articleId}
      userId={session.user.id}
    />
  );
}