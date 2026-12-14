import { useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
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
            pendingCount === 0 ||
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
                    console.error("Błąd synchronizacji:", error);

                    setSyncError(
                        error instanceof Error
                            ? error.message
                            : "Nie udało się zsynchronizować danych."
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
    }, [enabled, isOnline, pendingCount]);

    return {
        isOnline,
        isSyncing,
        pendingCount,
        syncError,
    };
}
