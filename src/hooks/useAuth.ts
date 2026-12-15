
import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";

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

export function useAuth(): UseAuthReturn {
    const [session, setSession] = useState<Session | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const { showError } = useError();

    useEffect(() => {
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, newSession) => {
            setSession(newSession);
            setIsLoading(false);
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);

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
