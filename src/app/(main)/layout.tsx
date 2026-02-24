"use client";

import { InpartSidebar } from "@/components/application/app-navigation/inpart-sidebar";

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-dvh">
            <InpartSidebar />
            <main className="flex-1 overflow-auto bg-secondary">{children}</main>
        </div>
    );
}
