import { useEffect, useState } from "react";

import { AppLayout } from "./components/layout/AppLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { HistoryPage } from "./pages/HistoryPage";
import { StatisticsPage } from "./pages/StatisticsPage";
import { SettingsPage } from "./pages/SettingsPage";

import { MeasurementForm } from "./components/measurements/MeasurementForm";
import { DeleteConfirmation } from "./components/measurements/DeleteConfirmation";

import { useMeasurements } from "./hooks/useMeasurements";
import { useMeasurementSync } from "./hooks/useMeasurementSync";
import { useError } from "./context/ErrorContext";

import { getOrCreateAnonymousUser } from "./lib/auth";
import type {Measurement, MeasurementFormData} from "./types/measurement";
import type {NavigationTab} from "./types/naviagation.ts";

export default function App() {
    const [activeTab, setActiveTab] = useState<NavigationTab>("home");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingMeasurement, setEditingMeasurement] =
        useState<Measurement | null>(null);
    const [measurementToDelete, setMeasurementToDelete] =
        useState<Measurement | null>(null);

    const [authReady, setAuthReady] = useState(false);
    const { showError } = useError();

    const {
        measurements,
        latestMeasurement,
        addMeasurement,
        updateMeasurement,
        deleteMeasurement,
    } = useMeasurements();

    useEffect(() => {
        async function initializeAuth() {
            try {
                await getOrCreateAnonymousUser();
                setAuthReady(true);
            } catch (error) {
                console.error("Auth initialization error:", error);

                showError(
                    error,
                    "Nie udało się połączyć z usługą synchronizacji. Spróbuj ponownie."
                );
            }
        }

        initializeAuth();
    }, [showError]);

    const syncStatus = useMeasurementSync({
        enabled: authReady,
    });

    function handleAddMeasurement() {
        setEditingMeasurement(null);
        setIsFormOpen(true);
    }

    function handleEditMeasurement(measurement: Measurement) {
        setEditingMeasurement(measurement);
        setIsFormOpen(true);
    }

    function handleCloseForm() {
        setIsFormOpen(false);
        setEditingMeasurement(null);
    }

    function handleDeleteMeasurement(id: string) {
        const measurement = measurements.find((item) => item.id === id);

        if (measurement) {
            setMeasurementToDelete(measurement);
        }
    }

    async function handleSave(data: MeasurementFormData) {
        try {
            await addMeasurement(data);
            setIsFormOpen(false);
        } catch (error) {
            showError(error, "Nie udało się zapisać pomiaru.");
        }
    }

    async function handleUpdate(
        id: string,
        data: MeasurementFormData
    ) {
        try {
            await updateMeasurement(id, data);
            setIsFormOpen(false);
            setEditingMeasurement(null);
        } catch (error) {
            showError(error, "Nie udało się zaktualizować pomiaru.");
        }
    }

    async function handleConfirmDelete() {
        if (!measurementToDelete) return;

        try {
            await deleteMeasurement(measurementToDelete.id);
            setMeasurementToDelete(null);
        } catch (error) {
            showError(error, "Nie udało się usunąć pomiaru.");
        }
    }

    function handleCancelDelete() {
        setMeasurementToDelete(null);
    }

    return (
        <AppLayout
            activeTab={activeTab}
            onTabChange={setActiveTab}
        >
            {activeTab === "home" && (
                <DashboardPage
                    measurements={measurements}
                    latestMeasurement={latestMeasurement}
                    onAdd={handleAddMeasurement}
                    onEdit={handleEditMeasurement}
                    onDelete={handleDeleteMeasurement}
                    onShowHistory={() => setActiveTab("history")}
                />
            )}

            {activeTab === "history" && (
                <HistoryPage
                    measurements={measurements}
                    onEdit={handleEditMeasurement}
                    onDelete={handleDeleteMeasurement}
                />
            )}

            {activeTab === "stats" && (
                <StatisticsPage measurements={measurements} />
            )}

            {activeTab === "settings" &&
                <SettingsPage />
            }

            {isFormOpen && (
                <MeasurementForm
                    measurement={editingMeasurement}
                    onSave={handleSave}
                    onUpdate={handleUpdate}
                    onClose={handleCloseForm}
                />
            )}

            {measurementToDelete && (
                <DeleteConfirmation
                    measurement={measurementToDelete}
                    onClose={handleCancelDelete}
                    onConfirm={handleConfirmDelete}
                />
            )}
        </AppLayout>
    );
}