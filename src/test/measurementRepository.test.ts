import { beforeEach, describe, expect, it } from "vitest";
import type { Measurement, MeasurementFormData } from "../types/measurement";
import {db} from "../db/database.ts";
import {addMeasurement, updateMeasurement, deleteMeasurement} from "../db/measurementRepository.ts";

const measurementData: MeasurementFormData = {
    sys: 120,
    dia: 80,
    pulse: 70,
    measuredAt: "2026-12-17T10:30",
};

describe("measurementRepository", () => {
    beforeEach(async () => {
        await db.measurements.clear();
        await db.syncQueue.clear();
    });

    describe("addMeasurement", () => {
        it("should add a measurement to the database", async () => {
            const id = await addMeasurement(measurementData);

            const measurement = await db.measurements.get(id);

            expect(measurement).toBeDefined();
            expect(measurement?.sys).toBe(120);
            expect(measurement?.dia).toBe(80);
            expect(measurement?.pulse).toBe(70);
        });

        it("should convert measuredAt to ISO format", async () => {
            const id = await addMeasurement(measurementData);

            const measurement = await db.measurements.get(id);

            expect(measurement?.measuredAt).toBe(
                new Date(measurementData.measuredAt).toISOString()
            );
        });

        it("should add a synchronization queue item", async () => {
            const id = await addMeasurement(measurementData);

            const queueItem = await db.syncQueue.get(id);

            expect(queueItem).toBeDefined();
            expect(queueItem?.measurementId).toBe(id);
            expect(queueItem?.token).toBeTruthy();
        });
    });

    describe("updateMeasurement", () => {
        it("should update an existing measurement", async () => {
            const id = "test-measurement-id";

            const originalMeasurement: Measurement = {
                ...measurementData,
                measuredAt: new Date(measurementData.measuredAt).toISOString(),
                id,
                createdAt: "2026-12-16T10:00:00.000Z",
                updatedAt: "2026-12-16T10:00:00.000Z",
            };

            await db.measurements.add(originalMeasurement);

            const updatedData: MeasurementFormData = {
                sys: 130,
                dia: 85,
                pulse: 75,
                measuredAt: "2026-12-17T12:00",
            };

            await updateMeasurement(id, updatedData);

            const measurement = await db.measurements.get(id);

            expect(measurement?.sys).toBe(130);
            expect(measurement?.dia).toBe(85);
            expect(measurement?.pulse).toBe(75);
            expect(measurement?.measuredAt).toBe(
                new Date(updatedData.measuredAt).toISOString()
            );
        });

        it("should preserve the original createdAt date", async () => {
            const id = "test-measurement-id";
            const createdAt = "2026-12-16T10:00:00.000Z";

            await db.measurements.add({
                ...measurementData,
                measuredAt: new Date(measurementData.measuredAt).toISOString(),
                id,
                createdAt,
                updatedAt: createdAt,
            });

            await updateMeasurement(id, measurementData);

            const measurement = await db.measurements.get(id);

            expect(measurement?.createdAt).toBe(createdAt);
        });

        it("should add the measurement to the synchronization queue", async () => {
            const id = "test-measurement-id";

            await db.measurements.add({
                ...measurementData,
                measuredAt: new Date(measurementData.measuredAt).toISOString(),
                id,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            await updateMeasurement(id, measurementData);

            expect(await db.syncQueue.get(id)).toBeDefined();
        });

        it("should throw an error when the measurement does not exist", async () => {
            await expect(
                updateMeasurement("non-existing-id", measurementData)
            ).rejects.toThrow("Nie znaleziono pomiaru.");

            expect(await db.syncQueue.count()).toBe(0);
        });
    });

    describe("deleteMeasurement", () => {
        it("should soft-delete a measurement", async () => {
            const id = "test-measurement-id";

            await db.measurements.add({
                ...measurementData,
                measuredAt: new Date(measurementData.measuredAt).toISOString(),
                id,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            await deleteMeasurement(id);

            const measurement = await db.measurements.get(id);

            expect(measurement).toBeDefined();
            expect(measurement?.deletedAt).toBeTruthy();
            expect(measurement?.updatedAt).toBe(measurement?.deletedAt);
        });

        it("should add the deleted measurement to the synchronization queue", async () => {
            const id = "test-measurement-id";

            await db.measurements.add({
                ...measurementData,
                measuredAt: new Date(measurementData.measuredAt).toISOString(),
                id,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            await deleteMeasurement(id);

            expect(await db.syncQueue.get(id)).toBeDefined();
        });

        it("should do nothing when the measurement does not exist", async () => {
            await expect(
                deleteMeasurement("non-existing-id")
            ).resolves.toBeUndefined();

            expect(await db.syncQueue.count()).toBe(0);
        });
    });
});
