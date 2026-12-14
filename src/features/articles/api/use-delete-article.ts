// ① 必要な機能をimportする
import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import { client } from "@/lib/rpc";
import { getApiErrorMessage } from "@/lib/api-error";
import { toast } from "sonner";

export const useDeleteArticle = () => {
    // ② queryClientを取得する
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (articleId: string) => {
            // ③ DELETE APIを呼び出す
            const response = await client.api.articles[
                ":articleId"
            ].$delete({
                param: {
                    articleId: articleId,
                },
            });

            // ④ 通信結果を確認する
            if (!response.ok) {

                const result = await getApiErrorMessage(
                    response,
                    "記事の削除に失敗しました"
                );

                throw new Error(result.message);
            }

            // ⑤ レスポンスのデータを取得する
            const result = await response.json();

            return result.data;
        },

        onSuccess: () => {
            // ⑦ 記事関連のキャッシュを無効化する
            queryClient.invalidateQueries({
                queryKey: ["articles"],
            })
            toast.success("記事を削除しました");
        },

        onError: () => {
            toast.error("記事の削除に失敗しました");
        }
    });

    // ⑦ mutationを返す
    return mutation;
};