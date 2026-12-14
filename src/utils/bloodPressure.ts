export type PressureLevel =
    | "optimal"
    | "normal"
    | "high-normal"
    | "hypertension";

export function getSystolicLevel(value: number): PressureLevel {
    if (value < 120) return "optimal";
    if (value < 130) return "normal";
    if (value < 140) return "high-normal";
    return "hypertension";
}

export function getDiastolicLevel(value: number): PressureLevel {
    if (value < 80) return "optimal";
    if (value < 85) return "normal";
    if (value < 90) return "high-normal";
    return "hypertension";
}

export function getPressureColor(level: PressureLevel): string {
    const colors: Record<PressureLevel, string> = {
        optimal: "text-emerald-500",
        normal: "text-blue-500",
        "high-normal": "text-amber-500",
        hypertension: "text-rose-500",
    };

    return colors[level];
}
