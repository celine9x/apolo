"use client";

import { useState } from "react";
import {
    Home02,
    BarChart01,
    FileSearch02,
    Lightbulb02,
    Inbox01,
    Rss02,
    Folder,
    Flag05,
    File06,
    Beaker01,
    Users01,
    FileCheck02,
    Scale01,
    BookOpen01,
    Building07,
    User01,
    Bell01,
    ChevronDown,
    ChevronUp,
    Plus,
    SearchLg,
    MessageSquare01,
    Stars01,
} from "@untitledui/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Badge } from "@/components/base/badges/badges";
import { Tooltip } from "@/components/base/tooltip/tooltip";
import { cx } from "@/utils/cx";

// Inpart Logo - Icon only
const InpartLogoIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="14" fill="url(#logo-gradient-icon)" />
        <circle cx="16" cy="16" r="6" fill="white" />
        <circle cx="16" cy="16" r="10" stroke="white" strokeWidth="2" fill="none" />
        <defs>
            <linearGradient id="logo-gradient-icon" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7F56D9" />
                <stop offset="1" stopColor="#9E77ED" />
            </linearGradient>
        </defs>
    </svg>
);

// Navigation section with collapsible items
interface NavSection {
    label: string;
    icon: React.FC<{ className?: string }>;
    href?: string;
    items?: {
        label: string;
        href: string;
        icon: React.FC<{ className?: string }>;
        badge?: string | number;
    }[];
}

const navSections: NavSection[] = [
    {
        label: "Analytics",
        icon: BarChart01,
        items: [{ label: "Dashboards and reports", href: "/analytics/dashboards", icon: FileSearch02, badge: "32" }],
    },
    {
        label: "Sourcing",
        icon: Lightbulb02,
        items: [
            { label: "Market Intelligence", href: "/sourcing/market-intelligence", icon: Lightbulb02, badge: "32" },
            { label: "Leads inbox", href: "/sourcing/leads", icon: Inbox01 },
            { label: "Network", href: "/sourcing/network", icon: Rss02 },
        ],
    },
    {
        label: "Portfolio",
        icon: Folder,
        items: [
            { label: "Initiatives", href: "/portfolio/initiatives", icon: Flag05, badge: "32" },
            { label: "Opportunities", href: "/portfolio/opportunities", icon: File06, badge: "546" },
            { label: "Assets", href: "/portfolio/assets", icon: Beaker01, badge: "1234" },
        ],
    },
    {
        label: "Collaboration",
        icon: Users01,
        items: [
            { label: "Alliances", href: "/collaboration/alliances", icon: Users01, badge: "15" },
            { label: "Agreements", href: "/collaboration/agreements", icon: FileCheck02, badge: "73654" },
            { label: "Obligations", href: "/collaboration/obligations", icon: Scale01, badge: "536374" },
        ],
    },
    {
        label: "Directory",
        icon: BookOpen01,
        items: [
            { label: "Companies", href: "/directory/companies", icon: Building07, badge: "253" },
            { label: "Contacts", href: "/directory/contacts", icon: User01, badge: "453" },
        ],
    },
];

// Types for chat history
type ConversationType = "opportunity-creation" | "intelligent-search";

interface Conversation {
    id: string;
    title: string;
    type: ConversationType;
    timestamp: Date;
}

// Sample chat history data
const sampleChatHistory: Conversation[] = [
    { id: "1", title: "OncoNexa Therapeutics", type: "opportunity-creation", timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    { id: "2", title: "Phase 1 pancreatic cancer", type: "intelligent-search", timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000) },
    { id: "3", title: "Moderna collaboration", type: "opportunity-creation", timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
    { id: "4", title: "Active in-licensing search", type: "intelligent-search", timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
];

// Helper to format relative time
const formatRelativeTime = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    return `${diffDays}d ago`;
};

// Sidebar widths
const COLLAPSED_WIDTH = 68;
const EXPANDED_WIDTH = 280;

// Main Sidebar Component
interface InpartSidebarProps {
    className?: string;
}

export const InpartSidebar = ({ className }: InpartSidebarProps) => {
    const pathname = usePathname();
    const [isExpanded, setIsExpanded] = useState(false);

    // Track which sections are expanded
    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
        Analytics: false,
        Sourcing: false,
        Portfolio: false,
        Collaboration: false,
        Directory: false,
    });

    const toggleSection = (label: string) => {
        setExpandedSections((prev) => ({
            ...prev,
            [label]: !prev[label],
        }));
    };

    return (
        <>
            {/* Desktop sidebar navigation */}
            <motion.aside
                className={cx(
                    "z-50 hidden h-dvh flex-col border-r border-secondary bg-primary lg:fixed lg:inset-y-0 lg:left-0 lg:flex",
                    className
                )}
                initial={false}
                animate={{ width: isExpanded ? EXPANDED_WIDTH : COLLAPSED_WIDTH }}
                transition={{ type: "spring", damping: 25, stiffness: 300, bounce: 0 }}
                onMouseEnter={() => setIsExpanded(true)}
                onMouseLeave={() => setIsExpanded(false)}
            >
                {/* Header */}
                <div className="flex items-center px-4 py-4">
                    <Link href="/" className="flex items-center">
                        <InpartLogoIcon className="size-8 shrink-0" />
                        <motion.span
                            className="ml-2 text-xl font-semibold text-primary overflow-hidden whitespace-nowrap"
                            initial={false}
                            animate={{ opacity: isExpanded ? 1 : 0, width: isExpanded ? "auto" : 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            inpart
                        </motion.span>
                    </Link>
                </div>

                {/* Create Button */}
                <div className="px-3 pb-2">
                    {isExpanded ? (
                        <Link
                            href="/"
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-solid px-4 py-2 text-white transition duration-100 ease-linear hover:bg-brand-solid_hover"
                        >
                            <Plus className="size-5 shrink-0" />
                            <span className="text-md font-semibold">Create</span>
                        </Link>
                    ) : (
                        <Tooltip title="Create" placement="right">
                            <Link
                                href="/"
                                className="flex size-10 items-center justify-center rounded-lg bg-brand-solid text-white transition duration-100 ease-linear hover:bg-brand-solid_hover"
                            >
                                <Plus className="size-5" />
                            </Link>
                        </Tooltip>
                    )}
                </div>

                {/* Search */}
                <div className="px-3 pb-2">
                    {isExpanded ? (
                        <Link
                            href="/ai/search"
                            className="flex items-center gap-2 rounded-lg border border-secondary bg-primary px-3 py-2 text-placeholder transition duration-100 ease-linear hover:border-tertiary hover:bg-secondary"
                        >
                            <SearchLg className="size-5 shrink-0 text-fg-quaternary" />
                            <span className="text-md">Quick search</span>
                        </Link>
                    ) : (
                        <Tooltip title="Quick search" placement="right">
                            <Link
                                href="/ai/search"
                                className={cx(
                                    "flex size-10 items-center justify-center rounded-lg transition duration-100 ease-linear",
                                    pathname === "/ai/search"
                                        ? "bg-brand-secondary text-fg-brand-primary"
                                        : "text-fg-quaternary hover:bg-secondary hover:text-fg-quaternary_hover"
                                )}
                            >
                                <SearchLg className="size-5" />
                            </Link>
                        </Tooltip>
                    )}
                </div>

                {/* Chat History (only when expanded) */}
                {isExpanded && (
                    <motion.div
                        className="border-b border-secondary px-3 pb-3"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                    >
                        <div className="mb-2 flex items-center justify-between px-2">
                            <div className="flex items-center gap-2">
                                <MessageSquare01 className="size-4 text-fg-quaternary" />
                                <span className="text-xs font-semibold uppercase text-quaternary">Recent Chats</span>
                            </div>
                            <Link href="/ai" className="text-xs text-brand-secondary hover:text-brand-primary">
                                View all
                            </Link>
                        </div>
                        <div className="space-y-0.5">
                            {sampleChatHistory.map((conversation) => {
                                const Icon = conversation.type === "intelligent-search" ? SearchLg : Stars01;
                                return (
                                    <Link
                                        key={conversation.id}
                                        href={`/ai/${conversation.type === "intelligent-search" ? "search" : "opportunity-creation"}?resume=${conversation.id}`}
                                        className="group flex items-center gap-3 rounded-lg px-2 py-1.5 transition duration-100 ease-linear hover:bg-secondary"
                                    >
                                        <Icon className="size-4 shrink-0 text-fg-quaternary" />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm text-primary group-hover:text-brand-secondary">{conversation.title}</p>
                                            <p className="text-xs text-quaternary">{formatRelativeTime(conversation.timestamp)}</p>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </motion.div>
                )}

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-2">
                    {/* Home Link */}
                    {isExpanded ? (
                        <Link
                            href="/"
                            className={cx(
                                "flex items-center gap-3 rounded-lg px-3 py-2 transition duration-100 ease-linear",
                                pathname === "/" ? "bg-brand-secondary text-brand-primary" : "text-secondary hover:bg-secondary hover:text-primary"
                            )}
                        >
                            <Home02 className={cx("size-5 shrink-0", pathname === "/" ? "text-fg-brand-primary" : "text-fg-quaternary")} />
                            <span className="text-md font-semibold">Home</span>
                        </Link>
                    ) : (
                        <Tooltip title="Home" placement="right">
                            <Link
                                href="/"
                                className={cx(
                                    "flex size-10 items-center justify-center rounded-lg transition duration-100 ease-linear",
                                    pathname === "/"
                                        ? "bg-brand-secondary text-fg-brand-primary"
                                        : "text-fg-quaternary hover:bg-secondary hover:text-fg-quaternary_hover"
                                )}
                            >
                                <Home02 className="size-5" />
                            </Link>
                        </Tooltip>
                    )}

                    {/* Navigation Sections */}
                    <div className="mt-4 space-y-1">
                        {navSections.map((section) => {
                            const Icon = section.icon;
                            const isActive = section.items?.some((item) => pathname === item.href);
                            const isSectionExpanded = expandedSections[section.label] ?? false;

                            if (isExpanded) {
                                return (
                                    <div key={section.label} className="py-1">
                                        <button
                                            onClick={() => toggleSection(section.label)}
                                            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition duration-100 ease-linear hover:bg-secondary"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Icon className={cx("size-5 shrink-0", isActive ? "text-fg-brand-primary" : "text-fg-quaternary")} />
                                                <span className="text-md font-semibold text-secondary">{section.label}</span>
                                            </div>
                                            {isSectionExpanded ? (
                                                <ChevronUp className="size-5 text-fg-quaternary" />
                                            ) : (
                                                <ChevronDown className="size-5 text-fg-quaternary" />
                                            )}
                                        </button>

                                        {isSectionExpanded && section.items && (
                                            <div className="mt-1 ml-3 space-y-0.5">
                                                {section.items.map((item) => {
                                                    const ItemIcon = item.icon;
                                                    const isItemActive = pathname === item.href;

                                                    return (
                                                        <Link
                                                            key={item.href}
                                                            href={item.href}
                                                            className={cx(
                                                                "flex items-center justify-between rounded-lg px-3 py-2 transition duration-100 ease-linear",
                                                                isItemActive
                                                                    ? "bg-brand-secondary text-brand-primary"
                                                                    : "text-secondary hover:bg-secondary hover:text-primary"
                                                            )}
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <ItemIcon
                                                                    className={cx("size-5 shrink-0", isItemActive ? "text-fg-brand-primary" : "text-fg-quaternary")}
                                                                />
                                                                <span className="text-md whitespace-nowrap">{item.label}</span>
                                                            </div>
                                                            {item.badge && (
                                                                <Badge color="gray" size="sm" type="modern">
                                                                    {item.badge}
                                                                </Badge>
                                                            )}
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            }

                            return (
                                <Tooltip key={section.label} title={section.label} placement="right">
                                    <button
                                        className={cx(
                                            "flex size-10 items-center justify-center rounded-lg transition duration-100 ease-linear",
                                            isActive
                                                ? "bg-brand-secondary text-fg-brand-primary"
                                                : "text-fg-quaternary hover:bg-secondary hover:text-fg-quaternary_hover"
                                        )}
                                    >
                                        <Icon className="size-5" />
                                    </button>
                                </Tooltip>
                            );
                        })}
                    </div>
                </nav>

                {/* Footer */}
                <div className="border-t border-secondary p-3">
                    {/* Notifications */}
                    {isExpanded ? (
                        <Link
                            href="/notifications"
                            className="flex items-center justify-between rounded-lg px-3 py-2 text-secondary transition duration-100 ease-linear hover:bg-secondary hover:text-primary"
                        >
                            <div className="flex items-center gap-3">
                                <Bell01 className="size-5 shrink-0 text-fg-quaternary" />
                                <span className="text-md">Notifications</span>
                            </div>
                            <Badge color="brand" size="sm" type="pill-color">
                                3
                            </Badge>
                        </Link>
                    ) : (
                        <Tooltip title="Notifications" placement="right">
                            <Link
                                href="/notifications"
                                className="relative flex size-10 items-center justify-center rounded-lg text-fg-quaternary transition duration-100 ease-linear hover:bg-secondary hover:text-fg-quaternary_hover"
                            >
                                <Bell01 className="size-5" />
                                <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-brand-solid text-[10px] font-medium text-white">
                                    3
                                </span>
                            </Link>
                        </Tooltip>
                    )}

                    {/* User Account */}
                    {isExpanded ? (
                        <Link
                            href="/account"
                            className="mt-1 flex items-center justify-between rounded-lg px-3 py-2 text-secondary transition duration-100 ease-linear hover:bg-secondary"
                        >
                            <div className="flex items-center gap-3">
                                <Avatar size="sm" src="/avatars/emma-dupont.jpg" initials="ED" />
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium text-primary">Emma Dupont</span>
                                    <Badge color="brand" size="sm" type="pill-color">
                                        Manager
                                    </Badge>
                                </div>
                            </div>
                            <ChevronDown className="size-5 text-fg-quaternary" />
                        </Link>
                    ) : (
                        <Tooltip title="Emma Dupont" placement="right">
                            <Link href="/account" className="mt-2 block">
                                <Avatar size="sm" src="/avatars/emma-dupont.jpg" initials="ED" />
                            </Link>
                        </Tooltip>
                    )}
                </div>
            </motion.aside>

            {/* Placeholder to take up physical space because the real sidebar has `fixed` position */}
            <div
                style={{ width: COLLAPSED_WIDTH }}
                className="hidden shrink-0 lg:block"
            />
        </>
    );
};
