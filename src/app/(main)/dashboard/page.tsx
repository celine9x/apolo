"use client";

import { ArrowUpRight, TrendUp01, Users01, File06, Building07 } from "@untitledui/icons";
import Link from "next/link";
import { Button } from "@/components/base/buttons/button";
import { Badge } from "@/components/base/badges/badges";

// Stat card component
const StatCard = ({
    label,
    value,
    change,
    icon: Icon,
}: {
    label: string;
    value: string;
    change: string;
    icon: React.FC<{ className?: string }>;
}) => (
    <div className="rounded-xl bg-primary p-5 ring-1 ring-secondary ring-inset">
        <div className="flex items-start justify-between">
            <div className="flex size-10 items-center justify-center rounded-lg bg-brand-secondary">
                <Icon className="size-5 text-fg-brand-primary" />
            </div>
            <Badge color="success" size="sm" type="pill-color">
                <TrendUp01 className="size-3 mr-1" />
                {change}
            </Badge>
        </div>
        <div className="mt-4">
            <p className="text-display-sm font-semibold text-primary">{value}</p>
            <p className="text-sm text-tertiary">{label}</p>
        </div>
    </div>
);

// Recent activity item
const ActivityItem = ({
    title,
    description,
    time,
    type,
}: {
    title: string;
    description: string;
    time: string;
    type: "opportunity" | "company" | "contact";
}) => {
    const icons = {
        opportunity: File06,
        company: Building07,
        contact: Users01,
    };
    const Icon = icons[type];

    return (
        <div className="flex items-start gap-3 py-3 border-b border-secondary last:border-b-0">
            <div className="flex size-8 items-center justify-center rounded-full bg-secondary">
                <Icon className="size-4 text-fg-quaternary" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-primary truncate">{title}</p>
                <p className="text-xs text-tertiary">{description}</p>
            </div>
            <span className="text-xs text-quaternary whitespace-nowrap">{time}</span>
        </div>
    );
};

export default function DashboardPage() {
    return (
        <div className="p-6 lg:p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-display-sm font-semibold text-primary">Welcome back, Emma</h1>
                <p className="mt-1 text-md text-tertiary">Here's what's happening with your portfolio today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
                <StatCard icon={File06} label="Active Opportunities" value="546" change="+12%" />
                <StatCard icon={Building07} label="Companies" value="253" change="+8%" />
                <StatCard icon={Users01} label="Contacts" value="453" change="+15%" />
                <StatCard icon={TrendUp01} label="This Month's Deals" value="24" change="+23%" />
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Recent Activity */}
                <div className="lg:col-span-2 rounded-xl bg-primary p-5 ring-1 ring-secondary ring-inset">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-primary">Recent Activity</h2>
                        <Button color="link-color" size="sm" iconTrailing={ArrowUpRight}>
                            View all
                        </Button>
                    </div>
                    <div>
                        <ActivityItem
                            type="opportunity"
                            title="OncoNexa Therapeutics — ONX-4521"
                            description="Opportunity created from AI assistant"
                            time="2h ago"
                        />
                        <ActivityItem
                            type="company"
                            title="BioNova Therapeutics"
                            description="New company added to directory"
                            time="4h ago"
                        />
                        <ActivityItem
                            type="opportunity"
                            title="Moderna — mRNA-5671"
                            description="Status changed to Due Diligence"
                            time="Yesterday"
                        />
                        <ActivityItem
                            type="contact"
                            title="Dr. Sarah Chen"
                            description="New contact from OncoNexa meeting"
                            time="Yesterday"
                        />
                        <ActivityItem
                            type="opportunity"
                            title="Pfizer — PF-07321332"
                            description="Agreement signed"
                            time="2 days ago"
                        />
                    </div>
                </div>

                {/* AI Assistant Quick Access */}
                <div className="rounded-xl bg-primary p-5 ring-1 ring-secondary ring-inset">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-brand-solid">
                            <svg className="size-5 text-white" viewBox="0 0 20 20" fill="none">
                                <path
                                    d="M10 4C6.686 4 4 6.686 4 10s2.686 6 6 6 6-2.686 6-6-2.686-6-6-6zm0 10.8a4.8 4.8 0 110-9.6 4.8 4.8 0 010 9.6z"
                                    fill="currentColor"
                                />
                                <circle cx="10" cy="10" r="2.4" fill="currentColor" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-primary">AI Assistant</h2>
                            <p className="text-xs text-tertiary">Powered by Inpart AI</p>
                        </div>
                    </div>

                    <p className="text-sm text-secondary mb-4">
                        Use AI to search your data, create opportunities from documents, or extract obligations from contracts.
                    </p>

                    <div className="space-y-2">
                        <Link
                            href="/ai"
                            className="flex items-center justify-between rounded-lg bg-brand-secondary p-3 transition hover:bg-brand-secondary/80"
                        >
                            <span className="text-sm font-medium text-brand-primary">Start a conversation</span>
                            <ArrowUpRight className="size-4 text-fg-brand-primary" />
                        </Link>
                        <Link
                            href="/ai/search"
                            className="flex items-center justify-between rounded-lg bg-secondary p-3 transition hover:bg-tertiary"
                        >
                            <span className="text-sm font-medium text-secondary">Intelligent search</span>
                            <ArrowUpRight className="size-4 text-fg-quaternary" />
                        </Link>
                        <Link
                            href="/ai/opportunity-creation"
                            className="flex items-center justify-between rounded-lg bg-secondary p-3 transition hover:bg-tertiary"
                        >
                            <span className="text-sm font-medium text-secondary">Create from document</span>
                            <ArrowUpRight className="size-4 text-fg-quaternary" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
