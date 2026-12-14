import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";

export const useGetArticle = (articleId: string) => {

  // ① useQueryを実行する
  const query = useQuery({

    // ② 記事IDを含めたqueryKeyを指定する
    queryKey: ["articles", "detail", articleId],

    // ③ queryFnを指定する
    queryFn: async () => {

      // ④ Hono Clientで記事詳細を取得する
      const response = await client.api.articles[":articleId"].$get({
        param: {
            articleId: articleId,
        },
      });

      // ⑤ エラー処理
      if(!response.ok){
        throw new Error("記事の取得に失敗しました");
      }

      // ⑥ JSONを解析する
      const result = await response.json();

      // ⑦ 記事データを返す
      return result.data;
    }
  })

  // ⑧ useQueryの戻り値を返す
  return query;

};