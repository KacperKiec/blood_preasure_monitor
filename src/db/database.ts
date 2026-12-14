import Dexie, { type Table } from "dexie";
import type { Measurement } from "../types/measurement";

export interface SyncQueueItem {
    measurementId: string;
    queuedAt: string;
    token: string;
}

class AppDatabase extends Dexie {
    measurements!: Table<Measurement, string>;
    syncQueue!: Table<SyncQueueItem, string>;

    constructor() {
        super("BloodPressureDB");

        this.version(1).stores({
            measurements: "id, measuredAt, createdAt",
        });

        this.version(2).stores({
            measurements: "id, measuredAt, createdAt, updatedAt",
            syncQueue: "&measurementId, queuedAt",
        });
    }
}

export const db = new AppDatabase();
