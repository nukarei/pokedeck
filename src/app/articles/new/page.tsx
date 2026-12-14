import { auth } from "@/auth";
import { redirect } from "next/navigation";

import { CreateArticleForm } from "@/features/articles/components/create-article-form";

export default async function NewArticlePage() {
  const session = await auth();

  if (!session) {
    redirect("/");
  }

  return <CreateArticleForm />;
}