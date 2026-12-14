import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import { z } from "zod";

import { client } from "@/lib/rpc";
import { updateArticleSchema } from "../schemas";
import { getApiErrorMessage } from "@/lib/api-error";
import { toast } from "sonner";


// 更新内容の型
type UpdateArticleValues = z.infer<
    typeof updateArticleSchema
>;

// mutationFnが受け取るデータの型
type UpdateArticleParams = {
    articleId: string;
    values: UpdateArticleValues;
};

export const useUpdateArticle = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async ({
            articleId,
            values,
        }: UpdateArticleParams) => {

            const response = await client.api.articles[
                ":articleId"
            ].$patch({
                param: {
                    articleId: articleId,
                },
                json: values,
            });

            if (!response.ok) {

                const result = await getApiErrorMessage(
                    response,
                    "記事の保存に失敗しました"
                );

                throw new Error(result.message);
            }
            const result = await response.json();

            return result.data;
        },

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["articles"],
            });
            toast.success("記事を保存しました");
        },

        onError: () => {
            toast.error("記事の保存に失敗しました");
        }
    });

    return mutation;
};