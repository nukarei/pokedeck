import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";

export const useGetArticles = () => {

  // ① useQueryを実行する
  const query = useQuery({

    // ② queryKeyを指定する
    queryKey: ["articles"],

    // ③ queryFnを指定する
    queryFn: async () => {

      // ④ Hono ClientでGETリクエストを送信する
      const response = await client.api.articles.$get();

      // ⑤ response.okで成功・失敗を確認する
      if(!response.ok){
        throw new Error("記事の取得に失敗しました");
      }

      // ⑥ response.json()でJSONを解析する
      const result = await response.json();

      // ⑦ 記事の配列だけを返す
      return result.data;
    }
    
})

    return query;
};