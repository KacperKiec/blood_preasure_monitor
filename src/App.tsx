
import {useEffect, useState} from "react";

import type {Measurement, MeasurementFormData} from "./types/measurement";
import type {NavigationTab} from "./types/naviagation.ts";

import { useMeasurements } from "./hooks/useMeasurements";

import { AppLayout } from "./components/layout/AppLayout";
import { MeasurementForm } from "./components/measurements/MeasurementForm";

import { DashboardPage } from "./pages/DashboardPage";
import { HistoryPage } from "./pages/HistoryPage";
import { StatisticsPage } from "./pages/StatisticsPage";
import {DeleteConfirmation} from "./components/measurements/DeleteConfirmation.tsx";
import {getOrCreateAnonymousUser} from "./lib/auth.ts";
import {saveMeasurementToCloud} from "./db/cloudMeasurementRepository.ts";
import {db} from "./db/database.ts";
import {syncPendingMeasurements} from "./db/syncMeasurements.ts";
import {useMeasurementSync} from "./hooks/useMeasurementSync.ts";

export default function App() {
    const [activeTab, setActiveTab] =
        useState<NavigationTab>("home");

    const [authReady, setAuthReady] = useState(false);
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

    const openDeletePanel = (id: string) => {
        const measurement = measurements.find((item) => item.id === id);

        if (measurement) {
            setMeasurementToDelete(measurement);
        }
    };

    const handleSave = async (data: MeasurementFormData) => {
        try {
            await addMeasurement(data);
            setIsFormOpen(false);
        } catch (error) {
            console.error("Nie udało się zapisać pomiaru:", error);
        }
    };

    const handleUpdate = async (id: string, data: MeasurementFormData) => {
        try {
            await updateMeasurement(id, data);
            setIsFormOpen(false);
        } catch (error) {
            console.error("Nie udało się zaktualizować pomiaru:", error);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteMeasurement(id);
            setMeasurementToDelete(null);
        } catch (error) {
            console.error("Nie udało się usunąć pomiaru:", error);
        }
    };

    const syncStatus = useMeasurementSync({
        enabled: authReady,
    });

    useEffect(() => {
        async function initialize() {
            try {
                const user = await getOrCreateAnonymousUser();

                console.log("Użytkownik Supabase:", user.id);

                setAuthReady(true);

                console.log("Użytkownik Supabase:", user.id);

                // Pobieramy najnowszy pomiar z IndexedDB.
                const measurement = await db.measurements
                    .orderBy("measuredAt")
                    .reverse()
                    .first();

                if (!measurement) {
                    console.log("Brak pomiarów do wysłania.");
                    return;
                }

                // Wysyłamy pomiar do Supabase.
                await saveMeasurementToCloud(measurement);

                console.log("Pomiar zapisany w Supabase:", measurement.id);
            } catch (error) {
                console.error("Błąd inicjalizacji:", error);
            }
        }

        initialize();
    }, []);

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
                    onDelete={openDeletePanel}
                    onShowHistory={() => setActiveTab("history")}
                />
            )}

            {activeTab === "history" && (
                <HistoryPage
                    measurements={measurements}
                    onEdit={openEditForm}
                    onDelete={openDeletePanel}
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
                    onUpdate={handleUpdate}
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
                       handleDelete(measurementToDelete.id);
                    }}
                />
            )}
        </AppLayout>
    );
}
