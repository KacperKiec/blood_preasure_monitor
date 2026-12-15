import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import { AlertCircle, X } from "lucide-react";

interface AppError {
    id: string;
    message: string;
}

interface ErrorContextType {
    showError: (error: unknown, fallbackMessage?: string) => void;
}

const ErrorContext = createContext<ErrorContextType | null>(null);

export function ErrorProvider({ children }: { children: ReactNode }) {
    const [errors, setErrors] = useState<AppError[]>([]);

    const showError = useCallback(
        (error: unknown, fallbackMessage = "Wystąpił nieoczekiwany błąd.") => {
            console.error("Application error:", error);

            const message =
                error instanceof Error && error.message
                    ? fallbackMessage
                    : fallbackMessage;

            const newError: AppError = {
                id: crypto.randomUUID(),
                message,
            };

            setErrors((previous) => [...previous, newError]);
        },
        []
    );

    const dismissError = useCallback((id: string) => {
        setErrors((previous) =>
            previous.filter((error) => error.id !== id)
        );
    }, []);

    return (
        <ErrorContext.Provider value={{ showError }}>
            {children}

            <div className="fixed top-4 left-0 right-0 z-[100] mx-auto flex max-w-lg flex-col gap-2 px-4">
                {errors.map((error) => (
                    <ErrorToast
                        key={error.id}
                        error={error}
                        onClose={() => dismissError(error.id)}
                    />
                ))}
            </div>
        </ErrorContext.Provider>
    );
}

function ErrorToast({
                        error,
                        onClose,
                    }: {
    error: AppError;
    onClose: () => void;
}) {
    useEffect(() => {
        const timeout = window.setTimeout(onClose, 6000);
        return () => window.clearTimeout(timeout);
    }, [onClose]);

    return (
        <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-200 bg-white p-4 shadow-lg"
        >
            <AlertCircle
                size={22}
                className="mt-0.5 shrink-0 text-red-500"
            />

            <p className="flex-1 text-sm font-medium text-gray-800">
                {error.message}
            </p>

            <button
                type="button"
                onClick={onClose}
                aria-label="Zamknij komunikat"
                className="shrink-0 text-gray-400 transition hover:text-gray-700"
            >
                <X size={18} />
            </button>
        </div>
    );
}

export function useError() {
    const context = useContext(ErrorContext);

    if (!context) {
        throw new Error("useError musi być używany wewnątrz ErrorProvider.");
    }

    return context;
}
