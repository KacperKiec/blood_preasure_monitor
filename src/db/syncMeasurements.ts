import { db } from "./database";
import { supabase } from "../lib/supabase";
import {
    getMeasurementsFromCloud,
    upsertMeasurementToCloud,
} from "./cloudMeasurementRepository";
import { mergeCloudMeasurements } from "./measurementSyncRepository";

export interface SyncResult {
    synced: number;
    remaining: number;
}

export async function syncPendingMeasurements(): Promise<SyncResult> {
    if (!navigator.onLine) {
        return {
            synced: 0,
            remaining: await db.syncQueue.count(),
        };
    }

    const { data: userData, error: userError } =
        await supabase.auth.getUser();

    if (userError) throw userError;

    if (!userData.user) {
        throw new Error("Brak zalogowanego użytkownika.");
    }

    const userId = userData.user.id;

    const cloudMeasurements = await getMeasurementsFromCloud();

    await mergeCloudMeasurements(cloudMeasurements);

    const pendingItems = await db.syncQueue
        .orderBy("queuedAt")
        .toArray();

    let synced = 0;

    for (const item of pendingItems) {
        const measurement = await db.measurements.get(
            item.measurementId
        );

        if (!measurement) {
            await db.syncQueue.delete(item.measurementId);
            continue;
        }

        await upsertMeasurementToCloud(measurement, userId);

        await db.transaction(
            "rw",
            db.syncQueue,
            async () => {
                const currentItem = await db.syncQueue.get(
                    item.measurementId
                );

                if (currentItem?.token === item.token) {
                    await db.syncQueue.delete(item.measurementId);
                    synced++;
                }
            }
        );
    }

    const latestCloudMeasurements =
        await getMeasurementsFromCloud();

    await mergeCloudMeasurements(latestCloudMeasurements);

    return {
        synced,
        remaining: await db.syncQueue.count(),
    };
}
