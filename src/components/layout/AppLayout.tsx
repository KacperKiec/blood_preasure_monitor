import type { ReactNode } from "react";
import { Header } from "./Header";
import { Navigation } from "./Navigation";
import type {NavigationTab} from "../../types/naviagation.ts";

interface AppLayoutProps {
    children: ReactNode;
    activeTab: NavigationTab;
    onTabChange: (tab: NavigationTab) => void;
}

export function AppLayout({
                              children,
                              activeTab,
                              onTabChange,
                          }: AppLayoutProps) {
    return (
        <div className="min-h-screen bg-[#F7F9FA] pb-28">
            <div className="mx-auto max-w-2xl">
                <Header onSettingsClick={() => onTabChange("settings")} />

                <main className="space-y-6 px-5">
                    {children}
                </main>
            </div>

            <Navigation
                activeTab={activeTab}
                onTabChange={onTabChange}
            />
        </div>
    );
}
