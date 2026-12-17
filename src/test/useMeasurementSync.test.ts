import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "../db/database";
import { syncPendingMeasurements } from "../db/syncMeasurements";
import {useMeasurementSync} from "../hooks/useMeasurementSync.ts";

const { mockShowError } = vi.hoisted(() => ({
    mockShowError: vi.fn(),
}));

vi.mock("../db/syncMeasurements", () => ({
    syncPendingMeasurements: vi.fn(),
}));

vi.mock("../context/ErrorContext", () => ({
    useError: () => ({
        showError: mockShowError,
    }),
}));

describe("useMeasurementSync", () => {
    beforeEach(async () => {
        await db.measurements.clear();
        await db.syncQueue.clear();

        vi.clearAllMocks();

        vi.mocked(syncPendingMeasurements).mockResolvedValue({
            synced: 0,
            remaining: 0,
        });

        Object.defineProperty(navigator, "onLine", {
            configurable: true,
            value: true,
        });
    });

    it("should start synchronization when enabled and online", async () => {
        renderHook(() => useMeasurementSync({ enabled: true }));

        await waitFor(() => {
            expect(syncPendingMeasurements).toHaveBeenCalledTimes(1);
        });
    });

    it("should not synchronize when disabled", async () => {
        renderHook(() => useMeasurementSync({ enabled: false }));

        await act(async () => {
            await Promise.resolve();
        });

        expect(syncPendingMeasurements).not.toHaveBeenCalled();
    });

    it("should not synchronize when offline", async () => {
        Object.defineProperty(navigator, "onLine", {
            configurable: true,
            value: false,
        });

        const { result } = renderHook(() =>
            useMeasurementSync({ enabled: true })
        );

        expect(result.current.isOnline).toBe(false);
        expect(syncPendingMeasurements).not.toHaveBeenCalled();
    });


    it("should start synchronization after regaining connection", async () => {
        Object.defineProperty(navigator, "onLine", {
            configurable: true,
            value: false,
        });

        const { result } = renderHook(() =>
            useMeasurementSync({ enabled: true })
        );

        await waitFor(() => {
            expect(result.current.isOnline).toBe(false);
            expect(result.current.pendingCount).toBe(0);
        });

        expect(syncPendingMeasurements).not.toHaveBeenCalled();

        await act(async () => {
            window.dispatchEvent(new Event("online"));
        });

        await waitFor(() => {
            expect(result.current.isOnline).toBe(true);
            expect(syncPendingMeasurements).toHaveBeenCalled();
        });
    });


    it("should update online status when connection is lost", async () => {
        const { result } = renderHook(() =>
            useMeasurementSync({ enabled: false })
        );

        expect(result.current.isOnline).toBe(true);

        await act(async () => {
            window.dispatchEvent(new Event("offline"));
        });

        expect(result.current.isOnline).toBe(false);
    });

    it("should handle synchronization errors", async () => {
        const error = new Error("Network error");

        vi.mocked(syncPendingMeasurements).mockRejectedValue(error);

        const consoleError = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        const { result } = renderHook(() =>
            useMeasurementSync({ enabled: true })
        );

        await waitFor(() => {
            expect(result.current.syncError).toBe(
                "Nie udało się zsynchronizować pomiarów."
            );
        });

        expect(mockShowError).toHaveBeenCalledWith(
            error,
            "Nie udało się zsynchronizować pomiarów. Spróbujemy ponownie."
        );

        expect(result.current.isSyncing).toBe(false);

        consoleError.mockRestore();
    });

    it("should expose the number of pending synchronization items", async () => {
        const { result } = renderHook(() =>
            useMeasurementSync({ enabled: false })
        );

        await waitFor(() => {
            expect(result.current.pendingCount).toBe(0);
        });

        await act(async () => {
            await db.syncQueue.put({
                measurementId: "measurement-1",
                queuedAt: new Date().toISOString(),
                token: "test-token",
            });
        });

        await waitFor(() => {
            expect(result.current.pendingCount).toBe(1);
        });
    });
});
