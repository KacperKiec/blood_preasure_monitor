import { db } from "./database";
import type {
    Measurement,
    MeasurementFormData,
} from "../types/measurement";

function toISOStringFromLocalDateTime(value: string): string {
    return new Date(value).toISOString();
}

async function queueSync(measurementId: string) {
    await db.syncQueue.put({
        measurementId,
        queuedAt: new Date().toISOString(),
        token: crypto.randomUUID(),
    });
}

export async function addMeasurement(
    data: MeasurementFormData
): Promise<string> {
    const now = new Date().toISOString();

    const measurement: Measurement = {
        ...data,
        measuredAt: toISOStringFromLocalDateTime(data.measuredAt),
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
    };

    await db.transaction(
        "rw",
        db.measurements,
        db.syncQueue,
        async () => {
            await db.measurements.add(measurement);
            await queueSync(measurement.id);
        }
    );

    return measurement.id;
}

export async function updateMeasurement(
    id: string,
    data: MeasurementFormData
): Promise<void> {
    await db.transaction(
        "rw",
        db.measurements,
        db.syncQueue,
        async () => {
            const measurement = await db.measurements.get(id);

            if (!measurement) {
                throw new Error("Nie znaleziono pomiaru.");
            }

            const updatedMeasurement: Measurement = {
                ...measurement,
                ...data,
                measuredAt: toISOStringFromLocalDateTime(data.measuredAt),
                updatedAt: new Date().toISOString(),
            };

            await db.measurements.put(updatedMeasurement);
            await queueSync(id);
        }
    );
}

export async function deleteMeasurement(
    id: string
): Promise<void> {
    await db.transaction(
        "rw",
        db.measurements,
        db.syncQueue,
        async () => {
            const measurement = await db.measurements.get(id);

            if (!measurement) return;

            const now = new Date().toISOString();

            await db.measurements.put({
                ...measurement,
                deletedAt: now,
                updatedAt: now,
            });

            await queueSync(id);
        }
    );
}
