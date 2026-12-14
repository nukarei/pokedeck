"use client";

import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { createArticleSchema } from "@/features/articles/schemas";
import { categoryFields, categoryLabels } from "@/features/articles/constants";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { RequiredBadge } from "./required-badge";

// ① フォームのデータ型
type FormValues = z.infer<typeof createArticleSchema>;

// ② propsの型
type ArticleFormProps = {
    defaultValues: FormValues;
    onSubmit: (values: FormValues) => void;
    submitLabel: string;
    isPending: boolean;
    isError: boolean;
    errorMessage?: string;
};

// ③ propsを受け取る
export const ArticleForm = ({
    defaultValues,
    onSubmit,
    submitLabel,
    isPending,
    isError,
    errorMessage,
}: ArticleFormProps) => {

    // プレビューの表示状態
    const [isPreview, setIsPreview] = useState(false);

    // ④ フォームの設定
    const form = useForm<FormValues>({
        resolver: zodResolver(createArticleSchema),
        defaultValues: defaultValues,
        shouldUnregister: true,
    });

    // ⑤ 現在のカテゴリーと本文を取得
    const category = form.watch("category");
    const content = form.watch("content");

    const fields = category
        ? categoryFields[category] ?? []
        : [];

    return (
        <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
        >
            <p className="text-sm text-gray-600 dark:text-gray-400">
                「公開時に必須」の項目は、下書き保存時は空欄でも構いません。
            </p>
            {/* ⑥ 記事タイトル */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                    <label htmlFor="title">記事タイトル</label>
                    <RequiredBadge />
                </div>

                <input
                    id="title"
                    {...form.register("title")}
                    placeholder="記事タイトル"
                    className="border border-gray-300 rounded-md p-2 dark:border-gray-600 dark:bg-gray-900"
                />
            </div>

            {/* タイトルのエラー表示 */}
            {form.formState.errors.title && (
                <p className="text-sm text-red-500 dark:text-red-400">
                    {form.formState.errors.title.message}
                </p>
            )}

            {/* ⑦ カテゴリー選択欄 */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                    <label htmlFor="category">カテゴリー</label>
                    <RequiredBadge />
                </div>
                <select
                    id="category"
                    {...form.register("category")}
                    className="border border-gray-300 rounded-md p-2 dark:border-gray-600 dark:bg-gray-900"
                >
                    <option value="deck_intro">デッキ紹介</option>
                    <option value="tournament">大会振り返り</option>
                    {category && !categoryFields[category] && (
                        <option value={category} disabled>
                            {categoryLabels[category] ?? "未分類"}（選択終了）
                        </option>
                    )}
                </select>
                {category && !categoryFields[category] && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        このカテゴリーは選択を終了しました。必要に応じて別のカテゴリーに変更してください。
                    </p>
                )}
            </div>

            {/* ⑧ デッキ名 */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                    <label htmlFor="deckName">デッキ名</label>
                    <RequiredBadge />
                </div>
                <input
                    id="deckName"
                    {...form.register("deckName")}
                    placeholder="デッキ名"
                    className="border border-gray-300 rounded-md p-2 dark:border-gray-600 dark:bg-gray-900"
                />
            </div>

            {/* ⑨ デッキコード */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                    <label htmlFor="deckCode">デッキコード</label>
                    <RequiredBadge />
                </div>
                <input
                    id="deckCode"
                    {...form.register("deckCode")}
                    placeholder="デッキコード"
                    className="border border-gray-300 rounded-md p-2 dark:border-gray-600 dark:bg-gray-900"
                />
            </div>

            {/* 編集・プレビュー切り替えボタン */}
            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={() => setIsPreview(false)}
                    className={`rounded-md px-4 py-2 ${!isPreview
                            ? "bg-blue-600 text-white hover:bg-blue-800"
                            : "bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
                        }`}
                >
                    編集
                </button>

                <button
                    type="button"
                    onClick={() => setIsPreview(true)}
                    className={`rounded-md px-4 py-2 ${isPreview
                            ? "bg-blue-600 text-white hover:bg-blue-800"
                            : "bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
                        }`}
                >
                    本文プレビュー
                </button>
            </div>

            {/* ⑩ カテゴリー別入力欄 */}
            {fields.map((field) => (
                <div
                    key={`${category}-${field.name}`}
                    className="flex flex-col gap-2"
                >
                    <label htmlFor={`content-${field.name}`} className="flex items-center gap-3">

                        {field.label}
                        {field.required && <RequiredBadge />}



                    </label>

                    {/* 本文入力欄 */}
                    <div className={isPreview ? "hidden" : ""}>
                        <textarea
                            id={`content-${field.name}`}
                            {...form.register(`content.${field.name}`)}
                            className="w-full rounded-md border border-gray-300 p-2 dark:border-gray-600 dark:bg-gray-900"
                            rows={6}
                        />
                    </div>

                    {/* プレビュー */}
                    {isPreview && (
                        <MarkdownRenderer
                            content={content?.[field.name] ?? ""}
                        />
                    )}
                </div>
            ))}

            {/* ⑪ 保存ボタン */}
            <button
                type="submit"
                disabled={isPending}
                className="rounded-md bg-blue-600 p-2 text-white enabled:hover:bg-blue-800 disabled:opacity-50"
            >
                {isPending ? "保存中..." : submitLabel}
            </button>

    
            {/* ⑬ 失敗メッセージ */}
            {isError && (
                <p className="text-red-500 dark:text-red-400 whitespace-pre-line">
                    {errorMessage ?? "保存に失敗しました"}
                </p>
            )}
        </form>
    );
};
