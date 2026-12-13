import { Heart, Settings } from "lucide-react";

interface HeaderProps {
    onSettingsClick: () => void;
}

export function Header({ onSettingsClick }: HeaderProps) {
    return (
        <header className="flex items-center justify-between px-5 py-5">
            <div className="flex items-center gap-2">
                <div className="rounded-xl bg-[#159C86] p-2 text-white">
                    <Heart size={21} />
                </div>
                <span className="text-xl font-bold tracking-tight">
          bloodly
        </span>
            </div>

            <button
                type="button"
                onClick={onSettingsClick}
                aria-label="Ustawienia"
                className="rounded-full bg-white p-3 text-gray-500 shadow-sm"
            >
                <Settings size={19} />
            </button>
        </header>
    );
}
