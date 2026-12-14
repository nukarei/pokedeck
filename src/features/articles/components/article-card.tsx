import Link from "next/link"
import { Layers } from "lucide-react";
import { CategoryBadge } from "./category-badge";
import { categoryLabels } from "../constants";
import { categoryColors, categoryIcons } from "../category-styles";

interface ArticleCardProps {
  id : string
  title : string
  authorName : string
  category : keyof typeof categoryLabels | null
}



export const ArticleCard = (
  { id, title, authorName, category }: ArticleCardProps
) => {
    

    const backgroundColor = category ? categoryColors[category] : "bg-gray-200";
    const CategoryIcon = category ? categoryIcons[category] : Layers;

  return (
    <Link href={`/articles/${id}`}>
    <article className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex flex-row gap-4 items-center"> 
        <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-500 dark:text-gray-400">{authorName}</p>
            <h2 className="mt-2 mb-4 text-lg font-bold">{title}</h2>
            <CategoryBadge category={category}/>
        </div>
        <div className={`w-24 h-24 shrink-0 rounded-md flex items-center justify-center ${backgroundColor}`}>
            <CategoryIcon className="w-10 h-10 text-gray-600" />
        </div>
        
    </article>
    </Link>
  );
};