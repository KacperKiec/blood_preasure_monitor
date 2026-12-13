import type { ButtonHTMLAttributes } from "react";

interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "ghost";
}

export function Button({
                           children,
                           variant = "primary",
                           className = "",
                           type = "button",
                           ...props
                       }: ButtonProps) {
    const variants = {
        primary: "bg-[#159C86] text-white hover:bg-[#117F6E]",
        secondary: "bg-[#E8F6F2] text-[#159C86]",
        ghost: "bg-transparent text-gray-500 hover:bg-gray-100",
    };

    return (
        <button
            type={type}
            className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
