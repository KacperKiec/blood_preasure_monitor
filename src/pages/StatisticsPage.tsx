import { useMemo, useState } from "react";
import type { Measurement, MeasurementPeriod } from "../types/measurement";
import { Card } from "../components/ui/Card";
import { BloodPressureChart } from "../components/charts/BloodPressureChart";
import {
    getSystolicLevel,
    getDiastolicLevel,
    getPressureColor,
} from "../utils/bloodPressure";

interface StatisticsPageProps {
    measurements: Measurement[];
}

export function StatisticsPage({
                                   measurements,
                               }: StatisticsPageProps) {
    const [period, setPeriod] = useState<MeasurementPeriod>("14");

    const filtered = useMemo(() => {
        const cutoff = Date.now() - Number(period) * 86400000;

        return measurements.filter(
            (item) => new Date(item.measuredAt).getTime() >= cutoff
        );
    }, [measurements, period]);

    const average = (key: "sys" | "dia"): number | null => {
        if (!filtered.length) return null;

        return Math.round(
            filtered.reduce((sum, item) => sum + item[key], 0) /
            filtered.length
        );
    };

    const averageSys = average("sys");
    const averageDia = average("dia");

    return (
        <>
            <section>
                <h1 className="text-2xl font-bold">Statystyki</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Historia Twoich pomiarów
                </p>
            </section>

            <Card>
                <h2 className="font-bold">Ciśnienie krwi</h2>

                <div className="my-5 flex gap-2">
                    {(["7", "14", "30"] as const).map((value) => (
                        <button
                            key={value}
                            onClick={() => setPeriod(value)}
                            className={`rounded-full px-4 py-2 text-sm transition-colors ${
                                period === value
                                    ? "bg-[#159C86] text-white"
                                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                            }`}
                        >
                            {value} dni
                        </button>
                    ))}
                </div>

                <BloodPressureChart measurements={filtered} />

                <div className="mt-4 flex justify-center gap-6 text-sm">
                    <span className="text-blue-600">● SYS</span>
                    <span className="text-rose-500">● DIA</span>
                </div>
            </Card>

            <div className="border-t border-gray-100">
                <h3 className="mb-3 text-sm font-semibold text-gray-700">
                    Zakresy ciśnienia
                </h3>

                <p className="mb-3 text-xs text-gray-400">
                    Orientacyjne progi SYS / DIA (mmHg)
                </p>

                <div className="space-y-3">
                    {[
                        { label: "Optymalne", value: "<120 / <80", color: "bg-emerald-400" },
                        { label: "Prawidłowe", value: "120–129 / 80–84", color: "bg-blue-400" },
                        { label: "Prawidłowe wysokie", value: "130–139 / 85–89", color: "bg-amber-400" },
                        { label: "Nadciśnienie", value: "≥140 / ≥90", color: "bg-rose-400" },
                    ].map((item) => (
                        <div key={item.label} className="flex items-center gap-3">
                            <span className={`h-3 w-3 rounded-sm ${item.color}`} />

                            <span className="flex-1 text-sm text-gray-600">
                    {item.label}
                </span>

                            <span className="text-sm font-medium text-gray-500">
                    {item.value}
                </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <StatCard
                    label="Średnie SYS"
                    value={averageSys}
                    color={
                        averageSys === null
                            ? undefined
                            : getPressureColor(getSystolicLevel(averageSys))
                    }
                />

                <StatCard
                    label="Średnie DIA"
                    value={averageDia}
                    color={
                        averageDia === null
                            ? undefined
                            : getPressureColor(getDiastolicLevel(averageDia))
                    }
                />
            </div>

            <p className="mt-2 text-center text-xs text-gray-400">
                Średnia z {filtered.length} pomiarów · ostatnie {period} dni
            </p>
        </>
    );
}

interface StatCardProps {
    label: string;
    value: number | null;
    color?: string;
}

function StatCard({ label, value, color }: StatCardProps) {
    return (
        <Card>
            <p className="text-xs text-gray-500">{label}</p>

            <p
                className={`mt-2 text-3xl font-bold ${
                    value === null
                        ? "text-gray-300"
                        : color ?? "text-gray-900"
                }`}
            >
                {value ?? "—"}
            </p>

            <p className="text-xs text-gray-400">mmHg</p>
        </Card>
    );
}
