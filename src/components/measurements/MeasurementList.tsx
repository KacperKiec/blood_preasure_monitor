import type { Measurement } from "../../types/measurement";
import { MeasurementCard } from "./MeasurementCard";
import { EmptyState } from "../ui/EmptyState";

interface MeasurementListProps {
    measurements: Measurement[];
    onEdit: (measurement: Measurement) => void;
    onDelete: (id: string) => void;
}

export function MeasurementList({
                                    measurements,
                                    onEdit,
                                    onDelete,
                                }: MeasurementListProps) {
    if (measurements.length === 0) {
        return (
            <EmptyState
                title="Brak pomiarów"
                description="Dodaj pierwszy pomiar, aby zobaczyć historię."
            />
        );
    }

    return (
        <div>
            {measurements.map((measurement) => (
                <MeasurementCard
                    key={measurement.id}
                    measurement={measurement}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
}
