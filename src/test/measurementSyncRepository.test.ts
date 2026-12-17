import { beforeEach, describe, expect, it } from "vitest";
import type { Measurement } from "../types/measurement";
import {db} from "../db/database.ts";
import {mergeCloudMeasurements} from "../db/measurementSyncRepository.ts";

const createMeasurement = (
    overrides: Partial<Measurement> = {}
): Measurement => ({
    id: "measurement-1",
    sys: 120,
    dia: 80,
    pulse: 70,
    measuredAt: "2026-12-17T10:00:00.000Z",
    createdAt: "2026-12-17T10:00:00.000Z",
    updatedAt: "2026-12-17T10:00:00.000Z",
    ...overrides,
});

describe("measurementSyncRepository", () => {
    beforeEach(async () => {
        await db.measurements.clear();
        await db.syncQueue.clear();
    });

    describe("mergeCloudMeasurements", () => {
        it("should add a cloud measurement that does not exist locally", async () => {
            const cloudMeasurement = createMeasurement();

            await mergeCloudMeasurements([cloudMeasurement]);

            const result = await db.measurements.get(cloudMeasurement.id);

            expect(result).toEqual(cloudMeasurement);
        });

        it("should update a local measurement when the cloud version is newer", async () => {
            const localMeasurement = createMeasurement({
                sys: 120,
                updatedAt: "2026-12-17T10:00:00.000Z",
            });

            const cloudMeasurement = createMeasurement({
                sys: 135,
                updatedAt: "2026-12-17T11:00:00.000Z",
            });

            await db.measurements.add(localMeasurement);

            await mergeCloudMeasurements([cloudMeasurement]);

            const result = await db.measurements.get(localMeasurement.id);

            expect(result?.sys).toBe(135);
            expect(result?.updatedAt).toBe(cloudMeasurement.updatedAt);
        });

        it("should preserve the local measurement when it is newer", async () => {
            const localMeasurement = createMeasurement({
                sys: 135,
                updatedAt: "2026-12-17T12:00:00.000Z",
            });

            const cloudMeasurement = createMeasurement({
                sys: 120,
                updatedAt: "2026-12-17T11:00:00.000Z",
            });

            await db.measurements.add(localMeasurement);

            await mergeCloudMeasurements([cloudMeasurement]);

            const result = await db.measurements.get(localMeasurement.id);

            expect(result?.sys).toBe(135);
            expect(result?.updatedAt).toBe(localMeasurement.updatedAt);
        });

        it("should preserve the local measurement when timestamps are equal", async () => {
            const timestamp = "2026-12-17T10:00:00.000Z";

            const localMeasurement = createMeasurement({
                sys: 125,
                updatedAt: timestamp,
            });

            const cloudMeasurement = createMeasurement({
                sys: 135,
                updatedAt: timestamp,
            });

            await db.measurements.add(localMeasurement);

            await mergeCloudMeasurements([cloudMeasurement]);

            const result = await db.measurements.get(localMeasurement.id);

            expect(result?.sys).toBe(125);
        });

        it("should skip a cloud measurement with a pending local change", async () => {
            const localMeasurement = createMeasurement({
                sys: 125,
                updatedAt: "2026-12-17T10:00:00.000Z",
            });

            const cloudMeasurement = createMeasurement({
                sys: 135,
                updatedAt: "2026-12-17T12:00:00.000Z",
            });

            await db.measurements.add(localMeasurement);

            await db.syncQueue.add({
                measurementId: localMeasurement.id,
                queuedAt: new Date().toISOString(),
                token: "test-token",
            });

            await mergeCloudMeasurements([cloudMeasurement]);

            const result = await db.measurements.get(localMeasurement.id);

            expect(result?.sys).toBe(125);
        });

        it("should merge multiple cloud measurements", async () => {
            const first = createMeasurement({
                id: "measurement-1",
                sys: 120,
            });

            const second = createMeasurement({
                id: "measurement-2",
                sys: 130,
            });

            await mergeCloudMeasurements([first, second]);

            expect(await db.measurements.count()).toBe(2);
            expect(await db.measurements.get("measurement-1")).toEqual(first);
            expect(await db.measurements.get("measurement-2")).toEqual(second);
        });

        it("should handle an empty cloud measurement list", async () => {
            await mergeCloudMeasurements([]);

            expect(await db.measurements.count()).toBe(0);
        });
    });
});
