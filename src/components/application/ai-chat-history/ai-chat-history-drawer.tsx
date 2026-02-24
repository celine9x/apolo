"use client";

import { useState } from "react";
import { X, MessageSquare01, Stars01, SearchLg, File06 } from "@untitledui/icons";
import Link from "next/link";
import { Button } from "@/components/base/buttons/button";
import { CloseButton } from "@/components/base/buttons/close-button";
import { cx } from "@/utils/cx";

// Types
type ConversationType = "opportunity-creation" | "intelligent-search" | "obligation-extraction";

interface Conversation {
    id: string;
    title: string;
    type: ConversationType;
    timestamp: Date;
    preview?: string;
}

// Sample conversations data
const sampleConversations: Conversation[] = [
    {
        id: "1",
        title: "OncoNexa Therapeutics",
        type: "opportunity-creation",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        preview: "Created opportunity from deck upload",
    },
    {
        id: "2",
        title: "Phase 1 pancreatic cancer opportunities",
        type: "intelligent-search",
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        preview: "Found 12 matching opportunities",
    },
    {
        id: "3",
        title: "Moderna collaboration analysis",
        type: "opportunity-creation",
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        preview: "Created opportunity from partnership deck",
    },
    {
        id: "4",
        title: "Active in-licensing search",
        type: "intelligent-search",
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        preview: "Found 24 active opportunities",
    },
    {
        id: "5",
        title: "BioNova Therapeutics",
        type: "opportunity-creation",
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        preview: "Created opportunity from meeting notes",
    },
    {
        id: "6",
        title: "Recent company contacts",
        type: "intelligent-search",
        timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        preview: "Listed 15 companies contacted this month",
    },
];

// Helper function to format relative time
const formatRelativeTime = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

// Helper function to group conversations by time period
const groupConversations = (conversations: Conversation[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisWeekStart = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const groups: { label: string; conversations: Conversation[] }[] = [
        { label: "Today", conversations: [] },
        { label: "This week", conversations: [] },
        { label: "Earlier", conversations: [] },
    ];

    conversations.forEach((conv) => {
        if (conv.timestamp >= today) {
            groups[0].conversations.push(conv);
        } else if (conv.timestamp >= thisWeekStart) {
            groups[1].conversations.push(conv);
        } else {
            groups[2].conversations.push(conv);
        }
    });

    return groups.filter((g) => g.conversations.length > 0);
};

// Conversation type icon and label
const getTypeInfo = (type: ConversationType) => {
    switch (type) {
        case "opportunity-creation":
            return { icon: Stars01, label: "Opportunity creation" };
        case "intelligent-search":
            return { icon: SearchLg, label: "Intelligent search" };
        case "obligation-extraction":
            return { icon: File06, label: "Obligation extraction" };
    }
};

// Conversation list item component
const ConversationItem = ({ conversation }: { conversation: Conversation }) => {
    const { icon: Icon, label: typeLabel } = getTypeInfo(conversation.type);

    return (
        <Link
            href={`/ai/${conversation.type === "intelligent-search" ? "search" : "opportunity-creation"}?resume=${conversation.id}`}
            className="group flex flex-col gap-1 rounded-lg p-3 transition duration-100 ease-linear hover:bg-secondary"
        >
            <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-medium text-primary group-hover:text-brand-secondary truncate">{conversation.title}</h4>
                <span className="text-xs text-quaternary whitespace-nowrap">{formatRelativeTime(conversation.timestamp)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-tertiary">
                <Icon className="size-3.5" />
                <span>{typeLabel}</span>
            </div>
        </Link>
    );
};

// Inpart AI Logo
const InpartLogo = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="32" height="32" rx="16" fill="url(#gradient-history)" />
        <path
            d="M16 8C11.582 8 8 11.582 8 16s3.582 8 8 8 8-3.582 8-8-3.582-8-8-8zm0 14.4a6.4 6.4 0 110-12.8 6.4 6.4 0 010 12.8z"
            fill="white"
        />
        <circle cx="16" cy="16" r="3.2" fill="white" />
        <defs>
            <linearGradient id="gradient-history" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7F56D9" />
                <stop offset="1" stopColor="#9E77ED" />
            </linearGradient>
        </defs>
    </svg>
);

// AI Chat History Drawer Component
interface AIChatHistoryDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export const AIChatHistoryDrawer = ({ isOpen, onClose }: AIChatHistoryDrawerProps) => {
    const groupedConversations = groupConversations(sampleConversations);

    return (
        <>
            {/* Backdrop */}
            <div
                className={cx(
                    "fixed inset-0 z-40 bg-overlay transition-opacity duration-200",
                    isOpen ? "opacity-100" : "pointer-events-none opacity-0"
                )}
                onClick={onClose}
            />

            {/* Drawer */}
            <aside
                className={cx(
                    "fixed inset-y-0 left-0 z-50 w-80 max-w-[calc(100vw-48px)] transform bg-primary shadow-xl transition-transform duration-200 ease-out",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="flex h-full flex-col">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-secondary px-4 py-4">
                        <div className="flex items-center gap-3">
                            <InpartLogo className="size-8" />
                            <h2 className="text-lg font-semibold text-primary">AI Conversations</h2>
                        </div>
                        <CloseButton size="sm" onPress={onClose} />
                    </div>

                    {/* New conversation button */}
                    <div className="border-b border-secondary p-4">
                        <Button href="/ai" color="secondary" size="sm" className="w-full justify-center" iconLeading={MessageSquare01}>
                            New conversation
                        </Button>
                    </div>

                    {/* Conversations list */}
                    <div className="flex-1 overflow-y-auto">
                        {groupedConversations.length > 0 ? (
                            groupedConversations.map((group) => (
                                <div key={group.label} className="px-2 py-3">
                                    <h3 className="mb-2 px-2 text-xs font-semibold text-quaternary uppercase">{group.label}</h3>
                                    <div className="space-y-0.5">
                                        {group.conversations.map((conversation) => (
                                            <ConversationItem key={conversation.id} conversation={conversation} />
                                        ))}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                                <MessageSquare01 className="size-10 text-fg-quaternary mb-3" />
                                <p className="text-sm text-tertiary">No conversations yet</p>
                                <p className="text-xs text-quaternary mt-1">Start a new conversation from the AI Home</p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="border-t border-secondary p-4">
                        <Link href="/ai" className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-secondary">
                            <InpartLogo className="size-8" />
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-primary">AI Home</span>
                                <span className="text-xs text-tertiary">Start a new task</span>
                            </div>
                        </Link>
                    </div>
                </div>
            </aside>
        </>
    );
};

// AI Avatar Button (to trigger the drawer)
interface AIAvatarButtonProps {
    onClick: () => void;
    hasUnread?: boolean;
}

export const AIAvatarButton = ({ onClick, hasUnread }: AIAvatarButtonProps) => {
    return (
        <button
            onClick={onClick}
            className="relative flex items-center justify-center rounded-lg p-1 transition duration-100 ease-linear hover:bg-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label="AI Conversations"
        >
            <InpartLogo className="size-8" />
            {hasUnread && (
                <span className="absolute top-0 right-0 size-2.5 rounded-full bg-brand-solid ring-2 ring-primary" />
            )}
        </button>
    );
};

// Export combined hook for easy usage
export const useAIChatHistory = () => {
    const [isOpen, setIsOpen] = useState(false);

    const open = () => setIsOpen(true);
    const close = () => setIsOpen(false);
    const toggle = () => setIsOpen((prev) => !prev);

    return {
        isOpen,
        open,
        close,
        toggle,
    };
};
