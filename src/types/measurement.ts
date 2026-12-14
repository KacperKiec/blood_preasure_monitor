export interface Measurement {
    id: string;
    sys: number;
    dia: number;
    pulse: number;
    measuredAt: string;
    createdAt: string;
    updatedAt: string;
    deletedAt?: string;
}

export type MeasurementFormData = Pick<
    Measurement,
    "sys" | "dia" | "pulse" | "measuredAt"
>;

export type MeasurementPeriod = "7" | "14" | "30";