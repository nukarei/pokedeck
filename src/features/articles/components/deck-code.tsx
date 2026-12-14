"use client";

import { useState } from "react";

type DeckCodeProps = {
    deckCode: string | null;
};

export const DeckCode = ({ deckCode }: DeckCodeProps) => {
    const [copied, setCopied] = useState(false);
    const [isError, setIsError] = useState(false);

    const onCopy = async () => {
        if (!deckCode) {
            return;
        }

        setCopied(false);
        setIsError(false);

        try {
            await navigator.clipboard.writeText(deckCode);
            setCopied(true);
        } catch {
            setIsError(true);
        }
    };

    return (
        <div className="flex flex-col gap-2">
            <h2 className="text-lg font-bold">
                デッキコード
            </h2>

            <div className="flex flex-wrap items-center gap-2">
                <p className="rounded-md bg-gray-100 p-4 dark:bg-gray-800">
                    {deckCode ?? "未設定"}
                </p>

                <button
                    type="button"
                    onClick={onCopy}
                    disabled={!deckCode}
                    className="rounded-md border px-4 py-2 enabled:hover:bg-gray-200 enabled:hover:text-gray-900 dark:border-gray-600 dark:enabled:hover:bg-gray-700 dark:enabled:hover:text-gray-100 disabled:opacity-50"
                >
                    {copied ? "コピー済み" : "コピー"}
                </button>
            </div>

            {isError && (
                <p className="text-sm text-red-500 dark:text-red-400">
                    コピーに失敗しました
                </p>
            )}
        </div>
    );
};
