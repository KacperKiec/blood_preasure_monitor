import { Heart, Plus } from "lucide-react";
import type { Measurement } from "../../types/measurement";
import { formatDate, formatTime } from "../../utils/date";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";

interface LatestMeasurementProps {
    measurement: Measurement | null;
    onAdd: () => void;
}

export function LatestMeasurement({
                                      measurement,
                                      onAdd,
                                  }: LatestMeasurementProps) {
    return (
        <Card>
            <div>
                <p className="text-sm text-gray-500">Ostatni pomiar</p>
                <p className="mt-1 text-xs text-gray-400">
                    {measurement
                        ? `${formatDate(measurement.measuredAt)}, ${formatTime(measurement.measuredAt)}`
                        : "Brak danych"}
                </p>
            </div>

            {measurement ? (
                <>
                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-[#EDF5FF] p-4">
                            <p className="text-sm font-medium text-blue-600">SYS</p>
                            <p className="mt-1 text-4xl font-bold text-blue-700">
                                {measurement.sys}
                            </p>
                            <p className="text-xs text-blue-500">mmHg</p>
                        </div>

                        <div className="rounded-2xl bg-[#FFF0F2] p-4">
                            <p className="text-sm font-medium text-rose-500">DIA</p>
                            <p className="mt-1 text-4xl font-bold text-rose-600">
                                {measurement.dia}
                            </p>
                            <p className="text-xs text-rose-400">mmHg</p>
                        </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#F8FAFB] p-4">
                        <div className="flex items-center gap-3">
                            <Heart className="text-rose-400" size={20} />
                            <span className="text-sm text-gray-600">Tętno</span>
                        </div>
                        <span className="font-bold">
              {measurement.pulse} BPM
            </span>
                    </div>
                </>
            ) : (
                <p className="py-8 text-center text-gray-400">
                    Dodaj swój pierwszy pomiar.
                </p>
            )}

            <Button onClick={onAdd} className="mt-5 w-full py-4">
                <Plus size={20} />
                Dodaj pomiar
            </Button>
        </Card>
    );
}
