import type {Measurement} from "../../types/measurement.ts";
import {Button} from "../ui/Button.tsx";
import {MeasurementCard} from "./MeasurementCard.tsx";

interface DeleteConfirmationProps {
    measurement: Measurement;
    onClose: () => void;
    onConfirm: () => void;
}

export function DeleteConfirmation({
                                        measurement,
                                        onClose,
                                        onConfirm
                                   }: DeleteConfirmationProps) {
    if (!measurement) return null;
    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl">

                <div className="mb-5 flex flex-col items-center text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            className="h-7 w-7 text-red-500"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 9v4m0 4h.01M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0Z"
                            />
                        </svg>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900">
                        Usunąć pomiar?
                    </h3>

                </div>

                <div className="mb-6 rounded-2xl border border-gray-100 bg-gray-50 p-3">
                    <MeasurementCard
                        measurement={measurement}
                        showActions={false}
                    />
                </div>

                <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <Button
                        type="button"
                        variant="secondary"
                        className="w-full py-3"
                        onClick={onClose}
                    >
                        Anuluj
                    </Button>

                    <Button
                        type="button"
                        className="w-full bg-red-500 py-3 text-white hover:bg-red-600"
                        onClick={onConfirm}
                    >
                        Usuń pomiar
                    </Button>
                </div>
            </div>
        </div>
    );
}