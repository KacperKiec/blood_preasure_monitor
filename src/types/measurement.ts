export interface Measurement {
    id: string;
    sys: number;
    dia: number;
    pulse: number;
    date: string;
}

export type MeasurementFormData = Omit<Measurement, "id">;

export type MeasurementPeriod = "7" | "14" | "30";
