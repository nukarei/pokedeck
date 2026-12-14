import { auth } from "@/auth";
import { redirect } from "next/navigation";

import { MyPageClient } from "@/features/articles/components/my-page-client";

export default async function MyPage() {
  const session = await auth();

  if (!session) {
    redirect("/");
  }

  return <MyPageClient />;
}