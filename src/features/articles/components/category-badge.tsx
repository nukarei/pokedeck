import { categoryLabels } from "../constants";
import { Layers } from "lucide-react";
import { categoryColors, categoryIcons } from "../category-styles";



type CategoryBadgeProps = {
    category : keyof typeof categoryLabels | null;
}



export const CategoryBadge = (
    { category }: CategoryBadgeProps
) => {
    if(!category){
        return (
            <span className="gap-1 inline-flex items-center rounded-full px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700" >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                未分類
            </span>
        );
    }

    const CategoryIcon = categoryIcons[category];

    return (
        <span className={`gap-1 inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${categoryColors[category]}`} >
            <CategoryIcon className="w-3.5 h-3.5" aria-hidden="true" />
            {categoryLabels[category]}
        </span>
    );
};