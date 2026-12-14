import { supabase } from "../lib/supabase";
import type { Measurement } from "../types/measurement";

export async function saveMeasurementToCloud(
    measurement: Measurement
): Promise<void> {
    const { data: userData, error: userError } =
        await supabase.auth.getUser();

    if (userError) {
        throw userError;
    }

    if (!userData.user) {
        throw new Error("Brak zalogowanego użytkownika.");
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
}
