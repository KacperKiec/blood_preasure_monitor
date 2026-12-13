import { Activity } from "lucide-react";

interface EmptyStateProps {
    title: string;
    description: string;
}

export function EmptyState({
                               title,
                               description,
                           }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center py-10 text-center">
            <Activity size={32} className="text-gray-300" />
            <h3 className="mt-3 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-gray-400">
                {description}
            </p>
        </div>
    );
}
