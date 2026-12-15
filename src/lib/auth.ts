import { supabase } from "./supabase";

export async function getOrCreateAnonymousUser() {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) {
        throw sessionError;
    }

    if (sessionData.session) {
        return sessionData.session.user;
    }

    const { data, error } = await supabase.auth.signInAnonymously();

    if (error) {
        throw error;
    }

    if (!data.user) {
        throw new Error("Nie udało się utworzyć użytkownika.");
    }

    return data.user;
}

export async function requestEmailLinking(email: string): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
        throw new Error("Podaj adres e-mail.");
    }

    const { data: userData, error: userError } =
        await supabase.auth.getUser();

    if (userError) throw userError;

    const user = userData.user;

    if (!user) {
        throw new Error("Nie znaleziono zalogowanego użytkownika.");
    }

    if (!user.is_anonymous) {
        throw new Error("To konto nie jest kontem anonimowym.");
    }

    const { error } = await supabase.auth.updateUser(
        { email: normalizedEmail },
        { emailRedirectTo: window.location.origin }
    );

    if (error) throw error;
}

export async function requestLoginLink(email: string): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
        throw new Error("Podaj adres e-mail.");
    }

    const { error } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
            shouldCreateUser: false,
            emailRedirectTo: window.location.origin,
        },
    });

    if (error) throw error;
}

export async function signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
}
