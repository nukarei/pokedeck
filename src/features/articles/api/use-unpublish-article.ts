import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import { client } from "@/lib/rpc";
import { getApiErrorMessage } from "@/lib/api-error";
import { toast } from "sonner";

export const useUnpublishArticle = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (articleId: string) => {
            const response = await client.api.articles[
                ":articleId"
            ].unpublish.$patch({
                param: {
                    articleId: articleId,
                },
            });

            if (!response.ok) {


                const result = await getApiErrorMessage(
                    response,
                    "記事の非公開に失敗しました"
                );

                throw new Error(result.message);

            }

            const result = await response.json();

            return result.data;
        },

        onSuccess: () => {
            // ⑦ 記事関連のキャッシュを無効化する
            queryClient.invalidateQueries({
                queryKey: ["articles"],
            })
            toast.success("記事を非公開にしました");
        },

        onError: () => {
            toast.error("記事の非公開に失敗しました");
        }
    });

    return mutation;
};