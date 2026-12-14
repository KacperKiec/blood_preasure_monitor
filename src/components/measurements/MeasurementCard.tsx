import { Pencil, Trash2 } from "lucide-react";
import type { Measurement } from "../../types/measurement";
import { formatDate, formatTime } from "../../utils/date";

interface MeasurementCardProps {
    measurement: Measurement;
    onEdit?: (measurement: Measurement) => void;
    onDelete?: (id: string) => void;
    showActions?: boolean;
}

export function MeasurementCard({
                                    measurement,
                                    onEdit,
                                    onDelete,
                                    showActions = true,
                                }: MeasurementCardProps) {
    return (
        <div className="flex items-center justify-between border-b border-gray-100 py-4 last:border-0">
            <div>
                <p className="text-sm font-semibold">
                    {formatDate(measurement.measuredAt)}
                    <span className="ml-2 font-normal text-gray-400">
                        {formatTime(measurement.measuredAt)}
                    </span>
                </p>

                <p className="mt-1 text-lg font-bold">
                    <span className="text-blue-600">{measurement.sys}</span>
                    <span className="mx-1 text-gray-300">/</span>
                    <span className="text-rose-500">{measurement.dia}</span>
                    <span className="ml-2 text-xs font-normal text-gray-400">
                        mmHg · {measurement.pulse} BPM
                    </span>
                </p>
            </div>

            {showActions && (
                <div className="flex gap-1">
                    <button
                        type="button"
                        onClick={() => onEdit?.(measurement)}
                        aria-label="Edytuj pomiar"
                        className="rounded-xl p-2 text-gray-400 hover:bg-gray-100"
                    >
                        <Pencil size={17} />
                    </button>

                    <button
                        type="button"
                        onClick={() => onDelete?.(measurement.id)}
                        aria-label="Usuń pomiar"
                        className="rounded-xl p-2 text-gray-400 hover:bg-rose-50 hover:text-rose-500"
                    >
                        <Trash2 size={17} />
                    </button>
                </div>
            )}
        </div>
    );
}