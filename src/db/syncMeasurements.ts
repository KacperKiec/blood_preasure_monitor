import { db } from "./database";
import { supabase } from "../lib/supabase";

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

        const cloudMeasurement = {
            id: measurement.id,
            user_id: userData.user.id,
            sys: measurement.sys,
            dia: measurement.dia,
            pulse: measurement.pulse,
            measured_at: measurement.measuredAt,
            created_at: measurement.createdAt,
            updated_at: measurement.updatedAt,
            deleted_at: measurement.deletedAt ?? null,
        };

        const { error } = await supabase
            .from("measurements")
            .upsert(cloudMeasurement, {
                onConflict: "id",
            });

        if (error) {
            throw error;
        }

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

    return {
        synced,
        remaining: await db.syncQueue.count(),
    };
}
