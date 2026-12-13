import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";
import type { Measurement } from "../../types/measurement";

interface BloodPressureChartProps {
    measurements: Measurement[];
}

export function BloodPressureChart({
                                       measurements,
                                   }: BloodPressureChartProps) {
    const data = [...measurements]
        .reverse()
        .map((item) => ({
            date: new Date(item.date).toLocaleDateString("pl-PL", {
                day: "2-digit",
                month: "2-digit",
            }),
            SYS: item.sys,
            DIA: item.dia,
        }));

    if (data.length === 0) {
        return (
            <div className="flex h-64 items-center justify-center text-sm text-gray-400">
                Brak danych do wyświetlenia wykresu.
            </div>
        );
    }

    return (
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                    <CartesianGrid stroke="#EDF0F2" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line
                        type="monotone"
                        dataKey="SYS"
                        stroke="#3986D8"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                    />
                    <Line
                        type="monotone"
                        dataKey="DIA"
                        stroke="#E47791"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
