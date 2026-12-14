import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import type { InferRequestType } from "hono/client";
import { client } from "@/lib/rpc";
import { getApiErrorMessage } from "@/lib/api-error";
import { toast } from "sonner";

type RequestType = InferRequestType<
  typeof client.api.articles.$post
>["json"];

export const useCreateArticle = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (values: RequestType) => {
      const response = await client.api.articles.$post({
        json: values,
      });

      if (!response.ok) {

        const result = await getApiErrorMessage(
          response,
          "下書きの保存に失敗しました"
        );

        throw new Error(result.message);
      }

      const result = await response.json();

      return result.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["articles", "me"],
      });
      toast.success("下書きを保存しました");
    },

    onError: () => {
      toast.error("下書きの保存に失敗しました");
    }
  });

  return mutation;
};