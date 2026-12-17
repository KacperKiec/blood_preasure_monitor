import { supabase } from "../lib/supabase";
import type { Measurement } from "../types/measurement";

interface CloudMeasurement {
    id: string;
    user_id: string;
    sys: number;
    dia: number;
    pulse: number;
    measured_at: string;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export async function upsertMeasurementToCloud(
    measurement: Measurement,
    userId: string
): Promise<void> {
    const cloudMeasurement: CloudMeasurement = {
        id: measurement.id,
        user_id: userId,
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
}

export async function getMeasurementsFromCloud(
    userId: string
): Promise<Measurement[]> {
    const { data, error } = await supabase
        .from("measurements")
        .select("*")
        .eq("user_id", userId)
        .order("measured_at", { ascending: false });

    if (error) throw error;

    return (data as CloudMeasurement[]).map((item) => ({
        id: item.id,
        sys: item.sys,
        dia: item.dia,
        pulse: item.pulse,
        measuredAt: item.measured_at,
        createdAt: item.created_at,
        updatedAt: item.updated_at,
        ...(item.deleted_at ? { deletedAt: item.deleted_at } : {}),
    }));
}
