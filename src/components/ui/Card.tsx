import type { ReactNode } from "react";

interface CardProps {
    children: ReactNode;
    className?: string;
}

export function Card({
                         children,
                         className = "",
                     }: CardProps) {
    return (
        <section
            className={`rounded-3xl bg-white p-5 shadow-sm ${className}`}
        >
            {children}
        </section>
    );
}
