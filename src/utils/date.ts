export function formatDate(date: string): string {
    return new Date(date).toLocaleDateString("pl-PL", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export function formatTime(date: string): string {
    return new Date(date).toLocaleTimeString("pl-PL", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function getCurrentDateTime(): string {
    const date = new Date();
    const offset = date.getTimezoneOffset();

    date.setMinutes(date.getMinutes() - offset);

    return date.toISOString().slice(0, 16);
}
