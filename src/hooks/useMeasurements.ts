import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/database";
import {
    addMeasurement,
    updateMeasurement,
    deleteMeasurement,
} from "../db/measurementRepository";
import type { MeasurementFormData } from "../types/measurement";

export function useMeasurements() {
    const measurements =
        useLiveQuery(
            () =>
                db.measurements
                    .filter((measurement) => !measurement.deletedAt)
                    .toArray()
                    .then((items) =>
                        items.sort(
                            (a, b) =>
                                new Date(b.measuredAt).getTime() -
                                new Date(a.measuredAt).getTime()
                        )
                    ),
            [],
            []
        ) ?? [];

    const latestMeasurement = measurements[0] ?? null;

    const handleAddMeasurement = (data: MeasurementFormData) => {
        return addMeasurement(data);
    };

    const handleUpdateMeasurement = (
        id: string,
        data: MeasurementFormData
    ) => {
        return updateMeasurement(id, data);
    };

    const handleDeleteMeasurement = (id: string) => {
        return deleteMeasurement(id);
    };

    return {
        measurements,
        latestMeasurement,
        addMeasurement: handleAddMeasurement,
        updateMeasurement: handleUpdateMeasurement,
        deleteMeasurement: handleDeleteMeasurement,
    };
}