import { useMemo, useState } from "react";
import type { Measurement, MeasurementPeriod } from "../types/measurement";
import { Card } from "../components/ui/Card";
import { BloodPressureChart } from "../components/charts/BloodPressureChart";

interface StatisticsPageProps {
    measurements: Measurement[];
}

export function StatisticsPage({
                                   measurements,
                               }: StatisticsPageProps) {
    const [period, setPeriod] = useState<MeasurementPeriod>("7");

    const filtered = useMemo(() => {
        const cutoff = Date.now() - Number(period) * 86400000;

        return measurements.filter(
            (item) => new Date(item.date).getTime() >= cutoff
        );
    }, [measurements, period]);

    const average = (key: "sys" | "dia") => {
        if (!filtered.length) return 0;

        return Math.round(
            filtered.reduce((sum, item) => sum + item[key], 0) /
            filtered.length
        );
    };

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
                    {(["7", "30", "90"] as const).map((value) => (
                        <button
                            key={value}
                            onClick={() => setPeriod(value)}
                            className={`rounded-full px-4 py-2 text-sm ${
                                period === value
                                    ? "bg-[#159C86] text-white"
                                    : "bg-gray-100 text-gray-500"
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

            <div className="grid grid-cols-2 gap-3">
                <StatCard label="Średnie SYS" value={average("sys")} />
                <StatCard label="Średnie DIA" value={average("dia")} />
            </div>
        </>
    );
}

interface StatCardProps {
    label: string;
    value: number;
}

function StatCard({ label, value }: StatCardProps) {
    return (
        <Card>
            <p className="text-xs text-gray-500">{label}</p>
            <p className="mt-2 text-3xl font-bold">{value}</p>
            <p className="text-xs text-gray-400">mmHg</p>
        </Card>
    );
}
