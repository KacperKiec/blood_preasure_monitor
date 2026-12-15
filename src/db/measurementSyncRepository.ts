import { db } from "./database";
import type { Measurement } from "../types/measurement";

export async function mergeCloudMeasurements(
    cloudMeasurements: Measurement[]
): Promise<void> {
    await db.transaction(
        "rw",
        db.measurements,
        db.syncQueue,
        async () => {
            for (const cloudMeasurement of cloudMeasurements) {
                const pendingChange = await db.syncQueue.get(
                    cloudMeasurement.id
                );

                if (pendingChange) continue;

                const localMeasurement = await db.measurements.get(
                    cloudMeasurement.id
                );

                if (!localMeasurement) {
                    await db.measurements.put(cloudMeasurement);
                    continue;
                }

                const cloudUpdatedAt = new Date(
                    cloudMeasurement.updatedAt
                ).getTime();

                const localUpdatedAt = new Date(
                    localMeasurement.updatedAt
                ).getTime();

                if (cloudUpdatedAt > localUpdatedAt) {
                    await db.measurements.put(cloudMeasurement);
                }
            }
        }
    );
}