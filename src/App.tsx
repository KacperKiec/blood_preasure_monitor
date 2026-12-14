
import { useState } from "react";

import type { Measurement } from "./types/measurement";
import type {NavigationTab} from "./types/naviagation.ts";

import { useMeasurements } from "./hooks/useMeasurements";

import { AppLayout } from "./components/layout/AppLayout";
import { MeasurementForm } from "./components/measurements/MeasurementForm";

import { DashboardPage } from "./pages/DashboardPage";
import { HistoryPage } from "./pages/HistoryPage";
import { StatisticsPage } from "./pages/StatisticsPage";
import {DeleteConfirmation} from "./components/measurements/DeleteConfirmation.tsx";

export default function App() {
    const [activeTab, setActiveTab] =
        useState<NavigationTab>("home");

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingMeasurement, setEditingMeasurement] =
        useState<Measurement | null>(null);
    const [measurementToDelete, setMeasurementToDelete] =
        useState<Measurement | null>(null);

    const {
        measurements,
        latestMeasurement,
        addMeasurement,
        updateMeasurement,
        deleteMeasurement,
    } = useMeasurements();

    const openAddForm = () => {
        setEditingMeasurement(null);
        setIsFormOpen(true);
    };

    const openEditForm = (measurement: Measurement) => {
        setEditingMeasurement(measurement);
        setIsFormOpen(true);
    };

    const handleDelete = (id: string) => {
        const measurement = measurements.find((item) => item.id === id);

        if (measurement) {
            setMeasurementToDelete(measurement);
        }
    };

    const handleSave = (
        data: Omit<Measurement, "id">
    ) => {
        if (editingMeasurement) {
            updateMeasurement(editingMeasurement.id, data);
        } else {
            addMeasurement(data);
        }

        setIsFormOpen(false);
        setEditingMeasurement(null);
    };

    return (
        <AppLayout
            activeTab={activeTab}
            onTabChange={setActiveTab}
        >
            {activeTab === "home" && (
                <DashboardPage
                    measurements={measurements}
                    latestMeasurement={latestMeasurement}
                    onAdd={openAddForm}
                    onEdit={openEditForm}
                    onDelete={handleDelete}
                    onShowHistory={() => setActiveTab("history")}
                />
            )}

            {activeTab === "history" && (
                <HistoryPage
                    measurements={measurements}
                    onEdit={openEditForm}
                    onDelete={handleDelete}
                />
            )}

            {activeTab === "stats" && (
                <StatisticsPage measurements={measurements} />
            )}

            {activeTab === "settings" && (
                <section>
                    <h1 className="text-2xl font-bold">Ustawienia</h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Ustawienia aplikacji pojawią się wkrótce.
                    </p>
                </section>
            )}

            {isFormOpen && (
                <MeasurementForm
                    measurement={editingMeasurement}
                    onSave={handleSave}
                    onClose={() => {
                        setIsFormOpen(false);
                        setEditingMeasurement(null);
                    }}
                />
            )}

            {measurementToDelete && (
                <DeleteConfirmation
                    measurement={measurementToDelete}
                    onClose={() => setMeasurementToDelete(null)}
                    onConfirm={() => {
                        deleteMeasurement(measurementToDelete.id);
                        setMeasurementToDelete(null);
                    }}
                />
            )}
        </AppLayout>
    );
}
