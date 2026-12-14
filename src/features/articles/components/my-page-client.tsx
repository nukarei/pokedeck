"use client";

import { useState } from "react";
import { Container } from "@/components/container";
import { useGetMyArticles } from "@/features/articles/api/use-get-my-articles";
import { usePublishArticle } from "@/features/articles/api/use-publish-article";
import { useDeleteArticle } from "@/features/articles/api/use-delete-article";
import { useUnpublishArticle } from "@/features/articles/api/use-unpublish-article";
import Link from "next/link";
import { Loading } from "@/components/loading";
import { ErrorState } from "@/components/error-state";
import { EmptyState } from "@/components/empty-state";
import { ArticleStatusBadge } from "./article-status-badge";
import { CategoryBadge } from "./category-badge";
import { TriangleAlert } from "lucide-react";
import { ApiError } from "@/lib/api-error";



const tabs = [
    { value: "all", label: "すべて" },
    { value: "published", label: "公開済み" },
    { value: "draft", label: "下書き" },
    { value: "private", label: "非公開" },
] as const;

export const MyPageClient = () => {
    const [status, setStatus] = useState<
        "all" | "published" | "draft" | "private"
    >("all");

    const {
        data: articles,
        isPending,
        isError,
        refetch,
    } = useGetMyArticles();

    const publishMutation = usePublishArticle();

    const deleteMutation = useDeleteArticle();

    const unpublishMutation = useUnpublishArticle();

    const onDelete = (articleId: string) => {
        const confirmed = window.confirm(
            "本当にこの記事を削除しますか？"
        );

        if (!confirmed) {
            return;
        }

        deleteMutation.mutate(articleId);
    };

    if (isPending) {
        return <Loading/>;
    }

    if (isError|| !articles) {
        return <ErrorState
                title="記事の取得に失敗しました"
                description="もう一度お試しください。"
                onRetry={() => refetch()}
                />
      }

    const filteredArticles =
        status === "all"
            ? articles
            : articles.filter((article) => article.status === status);

    return (
        <Container>
            <h1 className="text-2xl font-bold py-8">
                マイページ
            </h1>

            {articles.length === 0 ? (
                <EmptyState
                    title="記事がまだありません"
                    description="最初の記事を投稿しましょう。"
                    actionLabel="記事を作成する"
                    actionHref="/articles/new"
                />
            ) : (
            <>
            {/* ⑦ タブをmap()で生成 */}
            <div className="flex flex-wrap gap-3 mb-6">
                {tabs.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => setStatus(tab.value)}
                        className={`rounded-md px-4 py-2 ${status === tab.value
                            ? "bg-blue-600 text-white hover:bg-blue-800"
                            : "bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ⑧ 記事が0件の場合のメッセージ */}
            {filteredArticles.length === 0 && (
                <p className="font-bold">該当する記事がありません</p>
            )}

            {/* ⑨ filteredArticlesをmap()で表示 */}
            <div className="flex flex-col gap-4">
                {filteredArticles.map((article) => (


                    <div
                        key={article.id}
                        className="border border-gray-200 rounded-lg p-4 dark:border-gray-700"
                    >
                        
                        <h2 className="font-bold">
                            {article.title ?? "タイトルなし"}
                        </h2>
                        <div className="flex gap-2 mt-2 items-center flex-wrap">
                            <CategoryBadge category={article.category} />

                            <ArticleStatusBadge status={article.status} />
                        </div>
                        

                        <div className="mt-4 flex flex-wrap gap-2">

                        {/* 編集ボタン */}

                        <Link
                            href={`/articles/${article.id}/edit`}
                            className="inline-block rounded-md border px-4 py-2 hover:bg-gray-200 hover:text-gray-900 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-100"
                        >
                            編集する
                        </Link>

                        {/* 記事確認ボタン */}
                        <Link
                            href={`/articles/${article.id}`}
                            className="inline-block rounded-md border px-4 py-2 hover:bg-gray-200 hover:text-gray-900 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-100"
                        >
                            {article.status === "published"
                                ? "記事を見る"
                                : "プレビュー"}
                        </Link>

                        {/* 削除ボタン */}
                        <button
                            type="button"
                            onClick={() => onDelete(article.id)}
                            disabled={deleteMutation.isPending || publishMutation.isPending || unpublishMutation.isPending}
                            className="rounded-md border border-red-500 px-4 py-2 text-red-500 dark:text-red-400 enabled:hover:bg-red-700 enabled:hover:text-white disabled:opacity-50"
                        >
                            {deleteMutation.isPending &&
                                deleteMutation.variables === article.id
                                ? "削除中..."
                                : "削除する"}
                        </button>



                        {/* 公開・再公開ボタン */}
                        {(article.status === "draft" ||
                            article.status === "private") && (
                                <button
                                    type="button"
                                    disabled={
                                        publishMutation.isPending ||
                                        unpublishMutation.isPending ||
                                        deleteMutation.isPending
                                    }
                                    onClick={() => publishMutation.mutate(article.id)}
                                    className="rounded-md bg-blue-600 px-4 py-2 text-white enabled:hover:bg-blue-800 disabled:opacity-50"
                                >
                                    {publishMutation.isPending &&
                                        publishMutation.variables === article.id
                                        ? "公開中..."
                                        : article.status === "private"
                                            ? "再公開する"
                                            : "公開する"}
                                </button>
                            )}

                        {/* 非公開ボタン */}
                        {article.status === "published" && (
                            <button
                                type="button"
                                disabled={
                                    unpublishMutation.isPending ||
                                    publishMutation.isPending ||
                                    deleteMutation.isPending
                                }
                                onClick={() => unpublishMutation.mutate(article.id)}
                                className="rounded-md border px-4 py-2 enabled:hover:bg-gray-200 enabled:hover:text-gray-900 dark:border-gray-600 dark:enabled:hover:bg-gray-700 dark:enabled:hover:text-gray-100 disabled:opacity-50"
                            >
                                {unpublishMutation.isPending &&
                                    unpublishMutation.variables === article.id
                                    ? "非公開処理中..."
                                    : "非公開にする"}
                            </button>
                        )}
                        </div>

                        
                        {publishMutation.isError &&
    publishMutation.variables === article.id &&
    publishMutation.error instanceof ApiError &&
    publishMutation.error.isValidationError && (
                            <div role="alert" className="text-red-700 mt-4 p-4 rounded-lg border bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 dark:text-red-300">
                                <div className="flex items-center font-semibold gap-2">
                                    <TriangleAlert className="w-5 h-5"/>
                                    <p>記事を公開できません</p>
                                </div>
                                <p className="mt-2 text-sm whitespace-pre-line">
                                    {publishMutation.error.message}
                                </p>
                            </div>
                        )}
                        {deleteMutation.isError && deleteMutation.variables === article.id && (
                            <p role="alert" className="mt-2 text-sm text-red-500 dark:text-red-400">
                                {deleteMutation.error.message}
                            </p>
                        )}
                        {unpublishMutation.isError && unpublishMutation.variables === article.id && (
                            <p role="alert" className="mt-2 text-sm text-red-500 dark:text-red-400">
                                {unpublishMutation.error.message}
                            </p>
                        )}

                    </div>
                ))}
            </div>

            </>
            )}
        </Container >
    );
};
