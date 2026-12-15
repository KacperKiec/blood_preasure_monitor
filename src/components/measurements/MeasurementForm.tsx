import { X, CalendarDays } from "lucide-react";
import { useEffect, useState } from "react";
import type {
    Measurement,
    MeasurementFormData,
} from "../../types/measurement";
import { getCurrentDateTime } from "../../utils/date";
import { Button } from "../ui/Button";

interface MeasurementFormProps {
    measurement: Measurement | null;
    onSave: (data: MeasurementFormData) => Promise<void>;
    onUpdate: (id: string, data: MeasurementFormData) => Promise<void>;
    onClose: () => void;
}

export function MeasurementForm({
                                    measurement,
                                    onSave,
                                    onUpdate,
                                    onClose,
                                }: MeasurementFormProps) {
    const [sys, setSys] = useState("");
    const [dia, setDia] = useState("");
    const [pulse, setPulse] = useState("");
    const [measuredAt, setMeasuredAt] = useState(getCurrentDateTime());
    const [error, setError] = useState("");

    useEffect(() => {
        setSys(measurement ? String(measurement.sys) : "");
        setDia(measurement ? String(measurement.dia) : "");
        setPulse(measurement ? String(measurement.pulse) : "");
        setMeasuredAt(measurement?.measuredAt ?? getCurrentDateTime());
        setError("");
    }, [measurement]);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const values = {
            sys: Number(sys),
            dia: Number(dia),
            pulse: Number(pulse),
            measuredAt: measuredAt,
        };

        if (
            !sys || !dia || !pulse || !measuredAt ||
            !Number.isInteger(values.sys) ||
            !Number.isInteger(values.dia) ||
            !Number.isInteger(values.pulse) ||
            values.sys < 50 || values.sys > 300 ||
            values.dia < 30 || values.dia > 200 ||
            values.pulse < 20 || values.pulse > 250 ||
            values.sys <= values.dia
        ) {
            setError("Sprawdź poprawność wprowadzonych wartości.");
            return;
        }

        if (measurement === null) onSave(values);
        else onUpdate(measurement.id, values);
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-lg rounded-t-3xl bg-white p-6 pb-10 shadow-xl sm:rounded-3xl"
            >
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold">
                        {measurement ? "Edytuj pomiar" : "Nowy pomiar"}
                    </h2>
                    <button type="button" onClick={onClose} aria-label="Zamknij">
                        <X className="text-gray-400" />
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <NumberInput label="SYS (mmHg)" value={sys} onChange={setSys} />
                    <NumberInput label="DIA (mmHg)" value={dia} onChange={setDia} />
                </div>

                <NumberInput label="Puls (BPM)" value={pulse} onChange={setPulse} />

                <label className="mt-2 block text-sm font-medium text-gray-600">
                    Data i godzina
                    <div className="mt-2 flex items-center gap-2 rounded-xl border border-gray-200 px-3">
                        <CalendarDays size={18} className="text-gray-400" />
                        <input
                            required
                            type="datetime-local"
                            value={measuredAt}
                            onChange={(event) => setMeasuredAt(event.target.value)}
                            className="w-full bg-transparent py-3 outline-none"
                        />
                    </div>
                </label>

                {error && (
                    <p role="alert" className="mt-3 text-sm text-rose-600">
                        {error}
                    </p>
                )}

                <Button type="submit" className="mt-7 w-full py-4">
                    Zapisz pomiar
                </Button>
            </form>
        </div>
    );
}

interface NumberInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
}

function NumberInput({
                         label,
                         value,
                         onChange,
                     }: NumberInputProps) {
    return (
        <label className="mb-4 block text-sm font-medium text-gray-600">
            {label}
            <input
                required
                type="number"
                inputMode="numeric"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder="0"
                className="mt-2 w-full rounded-xl border border-gray-200 bg-[#FAFBFC] px-4 py-3 text-lg font-semibold outline-none focus:border-[#159C86]"
            />
        </label>
    );
}
