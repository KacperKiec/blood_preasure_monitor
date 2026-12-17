import { supabase } from "./supabase";

export async function getOrCreateAnonymousUser() {
    const {
        data: sessionData,
        error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (sessionData.session) {
        return sessionData.session.user;
    }

    const { data, error } =
        await supabase.auth.signInAnonymously();

    if (error) throw error;

    if (!data.user) {
        throw new Error(
            "Nie udało się utworzyć użytkownika."
        );
    }

    return data.user;
}
