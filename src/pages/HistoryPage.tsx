import type { Measurement } from "../types/measurement";
import { MeasurementList } from "../components/measurements/MeasurementList";
import { Card } from "../components/ui/Card";

interface HistoryPageProps {
    measurements: Measurement[];
    onEdit: (measurement: Measurement) => void;
    onDelete: (id: string) => void;
}

export function HistoryPage({
                                measurements,
                                onEdit,
                                onDelete,
                            }: HistoryPageProps) {
    return (
        <>
            <section>
                <h1 className="text-2xl font-bold">Historia</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Wszystkie zapisane pomiary
                </p>
            </section>

            <Card>
                <MeasurementList
                    measurements={measurements}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    showSorting
                />
            </Card>
        </>
    );
}
