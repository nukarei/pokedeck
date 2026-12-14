// ① 必要な機能をimportする
import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";

export const useGetMyArticles = () => {
  const query = useQuery({
    // ② queryKeyを指定する
    queryKey: ["articles", "me"],

    queryFn: async () => {
      const response = await client.api.articles.me.$get();

      if (!response.ok) {
        throw new Error("自分の記事の取得に失敗しました");
      }

      const result = await response.json();

      return result.data;
    },
  });

  // ⑦ queryを返す
  return query;
};