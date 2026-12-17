import { useState } from "react";
import { requestEmailLinking, requestLoginLink  } from "../lib/auth";
import { useError } from "../context/ErrorContext";
import type { User } from "@supabase/supabase-js";

interface SettingsPageProps {
    user: User | null;
    isLoading: boolean;
    isAnonymous: boolean;
    email: string | null;
    signOut: () => Promise<void>;
}

export function SettingsPage({
                                 user,
                                 isLoading,
                                 isAnonymous,
                                 email,
                                 signOut,
                             }: SettingsPageProps) {
    const {showError} = useError();

    const [emailInput, setEmailInput] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [emailSent, setEmailSent] = useState(false);
    const [loginEmail, setLoginEmail] = useState("");
    const [isLoginSending, setIsLoginSending] = useState(false);
    const [loginEmailSent, setLoginEmailSent] = useState(false);

    async function handleEmailLinking(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (isSending) return;

        setIsSending(true);
        setEmailSent(false);

        try {
            await requestEmailLinking(emailInput);
            setEmailSent(true);
        } catch (error) {
            showError(
                error,
                "Nie udało się wysłać wiadomości. Sprawdź adres e-mail i spróbuj ponownie."
            );
        } finally {
            setIsSending(false);
        }
    }

    async function handleLoginLink(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isLoginSending) return;

        setIsLoginSending(true);
        setLoginEmailSent(false);

        try {
            await requestLoginLink(loginEmail);
            setLoginEmailSent(true);
        } catch (error) {
            showError(
                error,
                "Nie udało się wysłać linku logowania. Spróbuj ponownie."
            );
        } finally {
            setIsLoginSending(false);
        }
    }

    if (isLoading) {
        return (
            <section>
                <h1 className="text-2xl font-bold">Ustawienia</h1>
                <p className="mt-2 text-sm text-gray-500">
                    Sprawdzanie stanu konta...
                </p>
            </section>
        );
    }


    return (
        <section>
            <h1 className="text-2xl font-bold">Ustawienia</h1>

            <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 pt-2">
                {!user ? (
                    <p className="text-sm text-gray-500">
                        Brak aktywnej sesji użytkownika.
                    </p>
                ) : (
                    <>
                        <div className="mt-3 space-y-3">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Status konta
                                </p>
                                <p className="font-medium">
                                    {isAnonymous
                                        ? "Konto anonimowe"
                                        : "Konto powiązane"}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Adres e-mail
                                </p>
                                <p className="font-medium">
                                    {email ?? "Niepowiązany"}
                                </p>
                            </div>

                            {!isAnonymous && (
                                <button
                                    type="button"
                                    onClick={signOut}
                                    className="mt-6 w-full rounded-xl border border-gray-300 px-4 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
                                >
                                    Wyloguj
                                </button>
                            )}
                        </div>

                        {isAnonymous && (
                            <div className="mt-6 border-t border-gray-100 pt-5">
                                <h3 className="font-semibold">
                                    Zabezpiecz swoje konto
                                </h3>

                                <p className="mt-1 text-sm text-gray-500">
                                    Powiąż adres e-mail, aby móc odzyskać
                                    dostęp do swoich pomiarów na innym urządzeniu.
                                </p>

                                <form
                                    onSubmit={handleEmailLinking}
                                    className="mt-4 space-y-3"
                                >
                                    <div>
                                        <label
                                            htmlFor="account-email"
                                            className="mb-1 block text-sm font-medium"
                                        >
                                            Adres e-mail
                                        </label>

                                        <input
                                            id="account-email"
                                            type="email"
                                            value={emailInput}
                                            onChange={(event) => {
                                                setEmailInput(event.target.value);
                                                setEmailSent(false);
                                            }}
                                            placeholder="twoj@email.com"
                                            required
                                            autoComplete="email"
                                            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSending}
                                        className="w-full rounded-xl bg-blue-600 px-4 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {isSending
                                            ? "Wysyłanie..."
                                            : "Wyślij link potwierdzający"}
                                    </button>
                                </form>

                                {emailSent && (
                                    <p
                                        role="status"
                                        className="mt-3 text-sm text-green-700"
                                    >
                                        Wiadomość została wysłana. Sprawdź
                                        swoją skrzynkę e-mail i kliknij link
                                        potwierdzający.
                                    </p>
                                )}
                            </div>
                        )}
                    </>
                )}

                {(!user || isAnonymous) && (
                    <div className="mt-6 border-t border-gray-100 pt-5">
                        <h3 className="font-semibold">
                            Masz już konto?
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Zaloguj się na istniejące konto, aby uzyskać dostęp
                            do zapisanych pomiarów.
                        </p>

                        <form
                            onSubmit={handleLoginLink}
                            className="mt-4 space-y-3"
                        >
                            <div>
                                <label
                                    htmlFor="login-email"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Adres e-mail konta
                                </label>

                                <input
                                    id="login-email"
                                    type="email"
                                    value={loginEmail}
                                    onChange={(event) => {
                                        setLoginEmail(event.target.value);
                                        setLoginEmailSent(false);
                                    }}
                                    placeholder="twoj@email.com"
                                    required
                                    autoComplete="email"
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoginSending}
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isLoginSending
                                    ? "Wysyłanie..."
                                    : "Wyślij link logowania"}
                            </button>
                        </form>

                        {loginEmailSent && (
                            <p
                                role="status"
                                className="mt-3 text-sm text-green-700"
                            >
                                Jeśli konto istnieje, wiadomość z linkiem logowania
                                została wysłana. Sprawdź swoją skrzynkę e-mail.
                            </p>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}