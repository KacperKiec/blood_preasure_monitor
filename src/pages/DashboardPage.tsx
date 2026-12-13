import type { Measurement } from "../types/measurement";
import { LatestMeasurement } from "../components/dashboard/LatestMeasurement";
import { MeasurementList } from "../components/measurements/MeasurementList";
import { Card } from "../components/ui/Card";

interface DashboardPageProps {
    measurements: Measurement[];
    latestMeasurement: Measurement | null;
    onAdd: () => void;
    onEdit: (measurement: Measurement) => void;
    onDelete: (id: string) => void;
    onShowHistory: () => void;
}

export function DashboardPage({
                                  measurements,
                                  latestMeasurement,
                                  onAdd,
                                  onEdit,
                                  onDelete,
                                  onShowHistory,
                              }: DashboardPageProps) {
    return (
        <>
            <section>
                <p className="text-sm text-gray-500">
                    Twój dziennik zdrowia
                </p>
                <h1 className="mt-1 text-2xl font-bold">
                    Dzień dobry 👋
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Monitoruj swoje pomiary w jednym miejscu.
                </p>
            </section>

            <LatestMeasurement
                measurement={latestMeasurement}
                onAdd={onAdd}
            />

            <Card>
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="font-bold">Ostatnie pomiary</h2>
                    <button
                        onClick={onShowHistory}
                        className="text-sm font-medium text-[#159C86]"
                    >
                        Zobacz wszystkie
                    </button>
                </div>

                <MeasurementList
                    measurements={measurements.slice(0, 3)}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            </Card>
        </>
    );
}
