import { getApiErrorMessage, ApiError } from "@/lib/api-error";

import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import { client } from "@/lib/rpc";
import { toast } from "sonner";

export const usePublishArticle = () => {
    // ② queryClientを取得する
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (articleId: string) => {
            // ③ 公開APIにPATCHリクエストを送信する
            const response = await client.api.articles[
                ":articleId"
            ].publish.$patch({
                param: {
                    articleId: articleId,
                },
            });

            // ④ response.okで通信結果を確認する
            if (!response.ok) {
                const result = await getApiErrorMessage(
                    response,
                    "記事の公開に失敗しました"
                );

                throw new ApiError(
                    result.message,
                    result.isValidationError
                );
            }

            // ⑤ response.json()でデータを取得する
            const result = await response.json();


            // ⑥ result.dataを返す
            return result.data;
        },

        onSuccess: () => {
            // ⑦ 記事関連のキャッシュを無効化する
            queryClient.invalidateQueries({
                queryKey: ["articles"],
            })
            toast.success("記事を公開しました");
        },

        onError: (error) => {
            if(error instanceof ApiError && error.isValidationError){
                return;
            }
        
            toast.error("記事の公開に失敗しました");
        }

    });

    // ⑧ mutationを返す
    return mutation;
};