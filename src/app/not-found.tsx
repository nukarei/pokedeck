import { Container } from "@/components/container";
import Link from "next/link";

export default function notFound() {
    return(
        <main>
            <Container>
                <div className="flex flex-col items-center gap-4 py-24">
                    <h1 className="text-6xl font-bold">404</h1>
                    <p className="text-xl font-bold">ページが見つかりません</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">お探しのページは存在しないか、削除された可能性があります。</p>
                    <Link href="/" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-800 cursor-pointer">トップページに戻る</Link>
                </div>
                
            </Container>
        </main>
    )
       
}