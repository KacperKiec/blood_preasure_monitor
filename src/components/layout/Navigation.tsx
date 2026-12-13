
import {
    Home,
    ChartNoAxesCombined,
    History,
    Settings,
} from "lucide-react";
import type {NavigationTab} from "../../types/naviagation.ts";

interface NavigationProps {
    activeTab: NavigationTab;
    onTabChange: (tab: NavigationTab) => void;
}

const items = [
    { id: "home", label: "Start", icon: Home },
    { id: "stats", label: "Statystyki", icon: ChartNoAxesCombined },
    { id: "history", label: "Historia", icon: History },
    { id: "settings", label: "Ustawienia", icon: Settings },
] satisfies {
    id: NavigationTab;
    label: string;
    icon: typeof Home;
}[];

export function Navigation({
                                     activeTab,
                                     onTabChange,
                                 }: NavigationProps) {
    return (
        <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pt-3 pb-[max(env(safe-area-inset-bottom),12px)] backdrop-blur">
            <div className="mx-auto flex max-w-2xl justify-around">
                {items.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => onTabChange(id)}
                        aria-current={activeTab === id ? "page" : undefined}
                        className={`flex flex-col items-center gap-1 px-3 py-1 text-xs ${
                            activeTab === id
                                ? "text-[#159C86]"
                                : "text-gray-400"
                        }`}
                    >
                        <Icon size={22} />
                        {label}
                    </button>
                ))}
            </div>
        </nav>
    );
}
