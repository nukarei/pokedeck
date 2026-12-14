import { articleStatusLabels } from "@/features/articles/constants";
import { Globe, FilePen, Lock } from "lucide-react";


type ArticleStatusBadgeProps = {
    status : keyof typeof articleStatusLabels;
}

const statusColors = {
    published: "bg-green-100 text-green-700",
    draft: "bg-gray-100 text-gray-700",
    private: "bg-orange-100 text-orange-700",
};

const statusIcons = {
    published: Globe,
    draft: FilePen,
    private: Lock,
};

export const ArticleStatusBadge = (
    { status }: ArticleStatusBadgeProps
) => {
    const StatusIcon = statusIcons[status];

    return (
        <span className={`gap-1 inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${statusColors[status]}`} >
            <StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />
            {articleStatusLabels[status]}
        </span>
    );
};