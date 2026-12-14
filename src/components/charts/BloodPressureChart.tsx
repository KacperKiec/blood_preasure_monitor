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
import {
    getSystolicLevel,
    getDiastolicLevel
} from "../../utils/bloodPressure";

interface BloodPressureChartProps {
    measurements: Measurement[];
}

const getLevelColor = (value: number, type: "sys" | "dia") => {
    const level =
        type === "sys"
            ? getSystolicLevel(value)
            : getDiastolicLevel(value);

    const colors: Record<string, string> = {
        optimal: "#10B981",
        normal: "#3B82F6",
        "high-normal": "#F59E0B",
        hypertension: "#F43F5E",
    };

    return colors[level];
};

export function BloodPressureChart({
                                       measurements,
                                   }: BloodPressureChartProps) {
    const data = [...measurements]
        .reverse()
        .map((item) => ({
            date: new Date(item.measuredAt).toLocaleDateString("pl-PL", {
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
                    <CartesianGrid
                        stroke="#EDF0F2"
                        vertical={false}
                    />

                    <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11 }}
                    />

                    <YAxis
                        domain={["auto", "auto"]}
                        tick={{ fontSize: 11 }}
                    />

                    <Tooltip />

                    {/* SYS */}
                    <Line
                        type="monotone"
                        dataKey="SYS"
                        name="Skurczowe"
                        stroke="#94A3B8"
                        strokeWidth={2}
                        dot={(props) => {
                            const { cx, cy, payload } = props;

                            if (
                                typeof cx !== "number" ||
                                typeof cy !== "number"
                            ) return null;

                            return (
                                <circle
                                    cx={cx}
                                    cy={cy}
                                    r={5}
                                    fill={getLevelColor(payload.SYS, "sys")}
                                    stroke="#FFFFFF"
                                    strokeWidth={2}
                                />
                            );
                        }}
                        activeDot={(props) => {
                            const { cx, cy, payload } = props;

                            if (typeof cx !== "number" || typeof cy !== "number") {
                                return null;
                            }

                            return (
                                <circle
                                    cx={cx}
                                    cy={cy}
                                    r={7}
                                    fill={getLevelColor(payload.SYS, "sys")}
                                    stroke="#FFFFFF"
                                    strokeWidth={2}
                                />
                            );
                        }}
                    />

                    {/* DIA */}
                    <Line
                        type="monotone"
                        dataKey="DIA"
                        name="Rozkurczowe"
                        stroke="#94A3B8"
                        strokeWidth={2}
                        dot={(props) => {
                            const { cx, cy, payload } = props;

                            if (
                                typeof cx !== "number" ||
                                typeof cy !== "number"
                            ) return null;

                            return (
                                <rect
                                    x={cx - 4}
                                    y={cy - 4}
                                    width={8}
                                    height={8}
                                    rx={1}
                                    fill={getLevelColor(payload.DIA, "dia")}
                                    stroke="#FFFFFF"
                                    strokeWidth={2}
                                />
                            );
                        }}
                        activeDot={(props) => {
                            const { cx, cy, payload } = props;

                            if (typeof cx !== "number" || typeof cy !== "number") {
                                return null;
                            }

                            return (
                                <rect
                                    x={cx - 6}
                                    y={cy - 6}
                                    width={12}
                                    height={12}
                                    rx={2}
                                    fill={getLevelColor(payload.DIA, "dia")}
                                    stroke="#FFFFFF"
                                    strokeWidth={2}
                                />
                            );
                        }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}