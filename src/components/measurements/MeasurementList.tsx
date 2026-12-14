import { useMemo, useState } from "react";
import type { Measurement } from "../../types/measurement";
import { MeasurementCard } from "./MeasurementCard";
import { EmptyState } from "../ui/EmptyState";
import { ArrowDown, ArrowUp } from "lucide-react";

type SortField = "date" | "sys" | "dia";
type SortDirection = "asc" | "desc";

const PAGE_SIZE = 15;

interface MeasurementListProps {
    measurements: Measurement[];
    onEdit: (measurement: Measurement) => void;
    onDelete: (id: string) => void;
    showSorting?: boolean;
}

export function MeasurementList({
                                    measurements,
                                    onEdit,
                                    onDelete,
                                    showSorting = false,
                                }: MeasurementListProps) {
    const [sortField, setSortField] = useState<SortField>("date");
    const [sortDirection, setSortDirection] =
        useState<SortDirection>("desc");
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDirection((current) =>
                current === "desc" ? "asc" : "desc"
            );
        } else {
            setSortField(field);
            setSortDirection("desc");
        }

        setVisibleCount(PAGE_SIZE);
    };

    const sortedMeasurements = useMemo(() => {
        return [...measurements].sort((a, b) => {
            let comparison = 0;

            switch (sortField) {
                case "date":
                    comparison =
                        new Date(a.measuredAt).getTime() -
                        new Date(b.measuredAt).getTime();
                    break;

                case "sys":
                    comparison = a.sys - b.sys;
                    break;

                case "dia":
                    comparison = a.dia - b.dia;
                    break;
            }

            return sortDirection === "asc"
                ? comparison
                : -comparison;
        });
    }, [measurements, sortField, sortDirection]);

    const visibleMeasurements = sortedMeasurements.slice(0, visibleCount);

    const hasMore = visibleCount < sortedMeasurements.length;

    if (measurements.length === 0) {
        return (
            <EmptyState
                title="Brak pomiarów"
                description="Dodaj pierwszy pomiar, aby zobaczyć historię."
            />
        );
    }

    const sortOptions: { field: SortField; label: string }[] = [
        { field: "date", label: "Data" },
        { field: "sys", label: "SYS" },
        { field: "dia", label: "DIA" },
    ];

    return (
        <div>
            {showSorting && (
                <div className="mb-4 flex gap-2">
                    {sortOptions.map(({ field, label }) => {
                        const isActive = sortField === field;

                        return (
                            <button
                                key={field}
                                type="button"
                                onClick={() => handleSort(field)}
                                aria-label={`Sortuj według ${label}, ${
                                    isActive
                                        ? sortDirection === "desc"
                                            ? "malejąco"
                                            : "rosnąco"
                                        : "malejąco"
                                }`}
                                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                                    isActive
                                        ? "border-[#159C86] bg-[#159C86]/10 text-[#159C86]"
                                        : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
                                }`}
                            >
                                {label}

                                {isActive && (
                                    sortDirection === "desc"
                                        ? <ArrowDown size={16} />
                                        : <ArrowUp size={16} />
                                )}
                            </button>
                        );
                    })}
                </div>
            )}

            {visibleMeasurements.map((measurement) => (
                <MeasurementCard
                    key={measurement.id}
                    measurement={measurement}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}

            {hasMore && (
                <button
                    type="button"
                    onClick={() =>
                        setVisibleCount((current) =>
                            Math.min(
                                current + PAGE_SIZE,
                                sortedMeasurements.length
                            )
                        )
                    }
                    className="mt-3 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
                >
                    Rozwiń więcej
                    <span className="ml-1 text-gray-400">
                        ({sortedMeasurements.length - visibleCount})
                    </span>
                </button>
            )}
        </div>
    );
}