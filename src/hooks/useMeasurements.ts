import { useMemo, useState } from "react";
import type {
    Measurement,
    MeasurementFormData,
} from "../types/measurement";
import { mockMeasurements } from "../data/mockMeasurements";

export function useMeasurements() {
    const [measurements, setMeasurements] =
        useState<Measurement[]>(mockMeasurements);

    const sortedMeasurements = useMemo(
        () =>
            [...measurements].sort(
                (a, b) =>
                    new Date(b.date).getTime() -
                    new Date(a.date).getTime()
            ),
        [measurements]
    );

    const latestMeasurement = sortedMeasurements[0] ?? null;

    const addMeasurement = (data: MeasurementFormData) => {
        const newMeasurement: Measurement = {
            ...data,
            id: crypto.randomUUID(),
        };

        setMeasurements((prev) => [...prev, newMeasurement]);
    };

    const updateMeasurement = (
        id: string,
        data: MeasurementFormData
    ) => {
        setMeasurements((prev) =>
            prev.map((measurement) =>
                measurement.id === id
                    ? { ...measurement, ...data }
                    : measurement
            )
        );
    };

    const deleteMeasurement = (id: string) => {
        setMeasurements((prev) =>
            prev.filter((measurement) => measurement.id !== id)
        );
    };

    return {
        measurements: sortedMeasurements,
        latestMeasurement,
        addMeasurement,
        updateMeasurement,
        deleteMeasurement,
    };
}
