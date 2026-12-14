import Link from "next/link";
import { Container } from "./container";
import { auth, signIn, signOut } from "@/auth";

export const Header = async () => {
    const session = await auth();

  return (
    
    <header className="border-b border-gray-200 dark:border-gray-700 ">
        <Container>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4">
                <Link href="/" className="text-2xl font-bold">
                    PokeDeck
                </Link>

                {session?.user ? (
                  // ログイン済みの場合の表示
                <form
                    action={async () => {
                    "use server";
                    await signOut({ redirectTo: "/" });
                    }}
                    className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3"
                >
                    <Link href="/mypage" className="font-bold">
                      マイページ
                    </Link>
                    <p className="max-w-full break-all font-bold">{session.user.name}</p>
                    <Link 
                    href="/articles/new" 
                    className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-800"
                    >
                      新規記事
                    </Link>
                    <button type="submit" className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-700 cursor-pointer">
                        ログアウト
                    </button>
                </form>
                ) : (
                  // 未ログインの場合の表示
                  <form
                    action={async () => {
                    "use server";
                    await signIn("google", { redirectTo: "/" });
                    }}
                  >
                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-800 cursor-pointer">
                        ログイン
                    </button>
                  </form>
                )}

            </div>
        </Container>
    </header>
    
    
  );
};
