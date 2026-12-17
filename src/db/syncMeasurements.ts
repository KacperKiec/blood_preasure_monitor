import { db } from "./database";
import { supabase } from "../lib/supabase";
import { getOrCreateAnonymousUser } from "../lib/anonymousAuth";
import {
    getMeasurementsFromCloud,
    upsertMeasurementToCloud,
} from "./cloudMeasurementRepository";
import { mergeCloudMeasurements } from "./measurementSyncRepository";

export interface SyncResult {
    synced: number;
    remaining: number;
}

let syncPromise: Promise<SyncResult> | null = null;

export function syncPendingMeasurements(): Promise<SyncResult> {
    if (syncPromise) {
        return syncPromise;
    }

    syncPromise = performSync();

    return syncPromise.finally(() => {
        syncPromise = null;
    });
}


async function performSync(): Promise<SyncResult> {
    if (!navigator.onLine) {
        return {
            synced: 0,
            remaining: await db.syncQueue.count(),
        };
    }

    const pendingCount = await db.syncQueue.count();

    const {
        data: { session },
        error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (
        !session &&
        localStorage.getItem("bp-logged-out") === "true"
    ) {
        return {
            synced: 0,
            remaining: pendingCount,
        };
    }

    if (!session && pendingCount === 0) {
        return {
            synced: 0,
            remaining: 0,
        };
    }

    const user = session
        ? session.user
        : await getOrCreateAnonymousUser();

    const userId = user.id;

    const cloudMeasurements = await getMeasurementsFromCloud(userId);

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
        await getMeasurementsFromCloud(userId);

    await mergeCloudMeasurements(latestCloudMeasurements);

    return {
        synced,
        remaining: await db.syncQueue.count(),
    };
}
