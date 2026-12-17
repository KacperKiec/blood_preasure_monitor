import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../db/database";
import type { Measurement } from "../types/measurement";
import {useMeasurements} from "../hooks/useMeasurements.ts";

const createMeasurement = (
    overrides: Partial<Measurement> = {}
): Measurement => ({
    id: crypto.randomUUID(),
    sys: 120,
    dia: 80,
    pulse: 70,
    measuredAt: "2026-12-17T10:00:00.000Z",
    createdAt: "2026-12-17T10:00:00.000Z",
    updatedAt: "2026-12-17T10:00:00.000Z",
    ...overrides,
});

const formData = {
    sys: 130,
    dia: 85,
    pulse: 75,
    measuredAt: "2026-12-17T12:00",
};

describe("useMeasurements", () => {
    beforeEach(async () => {
        await db.measurements.clear();
        await db.syncQueue.clear();
    });

    it("should return an empty list when there are no measurements", async () => {
        const { result } = renderHook(() => useMeasurements());

        await waitFor(() => {
            expect(result.current.measurements).toEqual([]);
        });

        expect(result.current.latestMeasurement).toBeNull();
    });

    it("should return measurements sorted by date, newest first", async () => {
        const older = createMeasurement({
            id: "older",
            measuredAt: "2026-12-15T10:00:00.000Z",
        });

        const newer = createMeasurement({
            id: "newer",
            measuredAt: "2026-12-17T10:00:00.000Z",
        });

        await db.measurements.bulkAdd([older, newer]);

        const { result } = renderHook(() => useMeasurements());

        await waitFor(() => {
            expect(result.current.measurements).toHaveLength(2);
        });

        expect(result.current.measurements[0].id).toBe("newer");
        expect(result.current.measurements[1].id).toBe("older");
    });

    it("should exclude soft-deleted measurements", async () => {
        const active = createMeasurement({ id: "active" });
        const deleted = createMeasurement({
            id: "deleted",
            deletedAt: "2026-12-17T11:00:00.000Z",
        });

        await db.measurements.bulkAdd([active, deleted]);

        const { result } = renderHook(() => useMeasurements());

        await waitFor(() => {
            expect(result.current.measurements).toHaveLength(1);
        });

        expect(result.current.measurements[0].id).toBe("active");
    });

    it("should return the latest measurement", async () => {
        const older = createMeasurement({
            id: "older",
            measuredAt: "2026-12-15T10:00:00.000Z",
        });

        const newer = createMeasurement({
            id: "newer",
            measuredAt: "2026-12-17T10:00:00.000Z",
        });

        await db.measurements.bulkAdd([older, newer]);

        const { result } = renderHook(() => useMeasurements());

        await waitFor(() => {
            expect(result.current.latestMeasurement?.id).toBe("newer");
        });
    });

    it("should add a measurement and update the hook state", async () => {
        const { result } = renderHook(() => useMeasurements());

        let id = "";

        await act(async () => {
            id = await result.current.addMeasurement(formData);
        });

        await waitFor(() => {
            expect(result.current.measurements).toHaveLength(1);
        });

        expect(result.current.measurements[0].id).toBe(id);
        expect(result.current.measurements[0].sys).toBe(130);
    });

    it("should update a measurement and refresh the hook state", async () => {
        const measurement = createMeasurement({ id: "measurement-1" });
        await db.measurements.add(measurement);

        const { result } = renderHook(() => useMeasurements());

        await waitFor(() => {
            expect(result.current.measurements).toHaveLength(1);
        });

        await act(async () => {
            await result.current.updateMeasurement(
                measurement.id,
                formData
            );
        });

        await waitFor(() => {
            expect(result.current.measurements[0].sys).toBe(130);
        });

        expect(result.current.measurements[0].dia).toBe(85);
    });

    it("should soft-delete a measurement and remove it from the hook state", async () => {
        const measurement = createMeasurement({ id: "measurement-1" });
        await db.measurements.add(measurement);

        const { result } = renderHook(() => useMeasurements());

        await waitFor(() => {
            expect(result.current.measurements).toHaveLength(1);
        });

        await act(async () => {
            await result.current.deleteMeasurement(measurement.id);
        });

        await waitFor(() => {
            expect(result.current.measurements).toHaveLength(0);
        });

        const storedMeasurement = await db.measurements.get(measurement.id);

        expect(storedMeasurement?.deletedAt).toBeTruthy();
    });
});
