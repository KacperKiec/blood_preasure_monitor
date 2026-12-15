import { useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useError } from "../context/ErrorContext";
import { db } from "../db/database";
import { syncPendingMeasurements } from "../db/syncMeasurements";

interface UseMeasurementSyncProps {
    enabled: boolean;
}

export function useMeasurementSync({
                                       enabled,
                                   }: UseMeasurementSyncProps) {
    const pendingCount = useLiveQuery(
        () => db.syncQueue.count(),
        [],
        0
    ) ?? 0;

    const [isOnline, setIsOnline] = useState(
        () => navigator.onLine
    );

    const [isSyncing, setIsSyncing] = useState(false);
    const [syncError, setSyncError] = useState<string | null>(null);

    const syncInProgress = useRef(false);
    const { showError } = useError();

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    useEffect(() => {
        if (
            !enabled ||
            !isOnline ||
            syncInProgress.current
        ) {
            return;
        }

        let cancelled = false;

        async function runSync() {
            if (syncInProgress.current) return;

            syncInProgress.current = true;
            setIsSyncing(true);
            setSyncError(null);

            try {
                let result = await syncPendingMeasurements();

                while (result.remaining > 0) {
                    if (cancelled || !navigator.onLine) break;

                    result = await syncPendingMeasurements();
                }
            } catch (error) {
                if (!cancelled) {
                    console.error("Synchronization error:", error);
                    setSyncError("Nie udało się zsynchronizować pomiarów.");
                    showError(
                        error,
                        "Nie udało się zsynchronizować pomiarów. Spróbujemy ponownie."
                    );
                }
            } finally {
                syncInProgress.current = false;

                if (!cancelled) {
                    setIsSyncing(false);
                }
            }
        }

        runSync();

        return () => {
            cancelled = true;
        };
    }, [enabled, isOnline, pendingCount, showError]);

    return {
        isOnline,
        isSyncing,
        pendingCount,
        syncError,
    };
}
