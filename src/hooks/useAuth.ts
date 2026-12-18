import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";

import { db } from "../db/database";
import { supabase } from "../lib/supabase";
import { signOut as signOutUser } from "../lib/auth";
import { useError } from "../context/ErrorContext";

interface UseAuthReturn {
    user: User | null;
    session: Session | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    isAnonymous: boolean;
    email: string | null;
    signOut: () => Promise<void>;
}

const DELETION_TOKEN_KEY =
    "bp-pending-anonymous-deletion-token";

export function useAuth(): UseAuthReturn {
    const [session, setSession] = useState<Session | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const { showError } = useError();

    useEffect(() => {
        let mounted = true;
        let sessionQueue = Promise.resolve();

        async function applySession(newSession: Session | null) {
            sessionQueue = sessionQueue.then(async () => {
                if (!mounted) return;

                if (newSession) {
                    const wasLoggedOut =
                        localStorage.getItem("bp-logged-out") === "true";

                    const previousUserId =
                        localStorage.getItem("bp-local-user-id");

                    const accountChanged =
                        previousUserId !== null &&
                        previousUserId !== newSession.user.id;

                    if (wasLoggedOut || accountChanged) {
                        await db.transaction(
                            "rw",
                            db.measurements,
                            db.syncQueue,
                            async () => {
                                await db.measurements.clear();
                                await db.syncQueue.clear();
                            }
                        );
                    }

                    const deletionToken =
                        localStorage.getItem(DELETION_TOKEN_KEY);

                    if (
                        deletionToken &&
                        !newSession.user.is_anonymous
                    ) {
                        try {
                            const { data, error } =
                                await supabase.functions.invoke(
                                    "confirm-anonymous-deletion",
                                    {
                                        body: {
                                            token: deletionToken,
                                        },
                                    }
                                );

                            if (error) throw error;

                            if (!data?.success) {
                                throw new Error(
                                    data?.error ??
                                    "Nie udało się potwierdzić usunięcia konta."
                                );
                            }
                        } catch (error) {
                            console.error(
                                "Anonymous account deletion error:",
                                error
                            );

                            showError(
                                error,
                                "Zalogowano na nowe konto, ale nie udało się usunąć poprzedniego konta anonimowego."
                            );
                        } finally {
                            localStorage.removeItem(
                                DELETION_TOKEN_KEY
                            );
                        }
                    }

                    localStorage.setItem(
                        "bp-local-user-id",
                        newSession.user.id
                    );

                    localStorage.removeItem("bp-logged-out");
                }

                if (mounted) {
                    setSession(newSession);
                    setIsLoading(false);
                }
            }).catch((error) => {
                console.error("Session processing error:", error);

                if (mounted) {
                    setIsLoading(false);
                    showError(
                        error,
                        "Nie udało się przygotować danych konta."
                    );
                }
            });

            await sessionQueue;
        }

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, newSession) => {
            window.setTimeout(() => {
                void applySession(newSession);
            }, 0);
        });

        async function initializeAuth() {
            try {
                const {
                    data: { session: currentSession },
                    error,
                } = await supabase.auth.getSession();

                if (error) throw error;

                await applySession(currentSession);
            } catch (error) {
                console.error("Auth initialization error:", error);

                if (mounted) {
                    setIsLoading(false);
                    showError(
                        error,
                        "Nie udało się odczytać danych konta."
                    );
                }
            }
        }

        async function refreshSessionOnReturn() {
            if (document.visibilityState !== "visible") {
                return;
            }

            try {
                const {
                    data: { session: currentSession },
                    error: sessionError,
                } = await supabase.auth.getSession();

                if (sessionError) throw sessionError;
                if (!currentSession) return;

                const {
                    data: { session: refreshedSession },
                    error: refreshError,
                } = await supabase.auth.refreshSession();

                if (refreshError) throw refreshError;

                await applySession(refreshedSession);
            } catch (error) {
                console.error("Session refresh error:", error);
                showError(
                    error,
                    "Nie udało się odświeżyć sesji użytkownika."
                );
            }
        }

        document.addEventListener(
            "visibilitychange",
            refreshSessionOnReturn
        );

        void initializeAuth();

        return () => {
            mounted = false;
            document.removeEventListener(
                "visibilitychange",
                refreshSessionOnReturn
            );

            subscription.unsubscribe();
        };
    }, [showError]);

    async function signOut() {
        try {
            await signOutUser();
        } catch (error) {
            showError(error, "Nie udało się wylogować.");
        }
    }

    const user = session?.user ?? null;

    return {
        user,
        session,
        isLoading,
        isAuthenticated: !!session,
        isAnonymous: user?.is_anonymous ?? false,
        email: user?.email || null,
        signOut,
    };
}
