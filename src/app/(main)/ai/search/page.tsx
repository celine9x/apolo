"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import {
    ArrowLeft,
    ArrowRight,
    ChevronDown,
    Paperclip,
    Share07,
    Microphone01,
    Copy01,
    ThumbsUp,
    ThumbsDown,
    RefreshCw04,
    DotsHorizontal,
    LinkExternal01,
    Building07,
    Briefcase02,
    FilterLines,
    Eye,
    EyeOff,
    InfoCircle,
} from "@untitledui/icons";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/base/buttons/button";
import { CloseButton } from "@/components/base/buttons/close-button";
import { Badge } from "@/components/base/badges/badges";
import { cx } from "@/utils/cx";

// Flow states
type FlowState = "idle" | "processing" | "complete" | "error" | "no-results";

// Auto mode options
type AutoMode = "auto" | "my-data" | "pharmaprojects" | "cortellis" | "all";

// Inpart AI Logo Component
const InpartLogo = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="32" height="32" rx="16" fill="url(#gradient-search)" />
        <path
            d="M16 8C11.582 8 8 11.582 8 16s3.582 8 8 8 8-3.582 8-8-3.582-8-8-8zm0 14.4a6.4 6.4 0 110-12.8 6.4 6.4 0 010 12.8z"
            fill="white"
        />
        <circle cx="16" cy="16" r="3.2" fill="white" />
        <defs>
            <linearGradient id="gradient-search" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7F56D9" />
                <stop offset="1" stopColor="#9E77ED" />
            </linearGradient>
        </defs>
    </svg>
);

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
    const colorMap: Record<string, "success" | "warning" | "error" | "gray" | "brand"> = {
        Active: "success",
        "On-Hold": "gray",
        Declined: "error",
        Signed: "brand",
    };
    return (
        <Badge color={colorMap[status] || "gray"} size="sm" type="pill-color">
            {status}
        </Badge>
    );
};

// Sample search results data
const sampleResults = [
    {
        id: "1",
        title: "BioNova Therapeutics — BNV-301 In-Licensing",
        company: "BioNova Therapeutics",
        asset: "BNV-301",
        type: "In-licensing",
        stage: "Phase 1",
        status: "Active",
    },
    {
        id: "2",
        title: "Oncovax Inc — OVX-102 Partnership",
        company: "Oncovax Inc",
        asset: "OVX-102",
        type: "Co-development",
        stage: "Phase 1",
        status: "Active",
    },
    {
        id: "3",
        title: "PancraTech — PCT-445 Evaluation",
        company: "PancraTech",
        asset: "PCT-445",
        type: "In-licensing",
        stage: "Phase 1",
        status: "On-Hold",
    },
    {
        id: "4",
        title: "ImmunoGen Labs — IGL-789 Assessment",
        company: "ImmunoGen Labs",
        asset: "IGL-789",
        type: "In-licensing",
        stage: "Phase 1",
        status: "Active",
    },
    {
        id: "5",
        title: "CellThera — CTX-221 Screening",
        company: "CellThera",
        asset: "CTX-221",
        type: "Acquisition",
        stage: "Phase 1",
        status: "Active",
    },
    {
        id: "6",
        title: "NeoMed Pharma — NMP-556 Review",
        company: "NeoMed Pharma",
        asset: "NMP-556",
        type: "In-licensing",
        stage: "Phase 1",
        status: "Declined",
    },
    {
        id: "7",
        title: "Apex Biologics — APX-901 Partnership",
        company: "Apex Biologics",
        asset: "APX-901",
        type: "Co-development",
        stage: "Phase 1",
        status: "Active",
    },
    {
        id: "8",
        title: "Vanguard Oncology — VGO-178 License",
        company: "Vanguard Oncology",
        asset: "VGO-178",
        type: "In-licensing",
        stage: "Phase 1",
        status: "Active",
    },
    {
        id: "9",
        title: "Precision Cancer — PRC-334 Deal",
        company: "Precision Cancer",
        asset: "PRC-334",
        type: "In-licensing",
        stage: "Phase 1",
        status: "On-Hold",
    },
    {
        id: "10",
        title: "TumorShield — TSH-667 Opportunity",
        company: "TumorShield",
        asset: "TSH-667",
        type: "Acquisition",
        stage: "Phase 1",
        status: "Active",
    },
    {
        id: "11",
        title: "MicroTech Bio — MTB-445 Assessment",
        company: "MicroTech Bio",
        asset: "MTB-445",
        type: "In-licensing",
        stage: "Phase 1",
        status: "Active",
    },
    {
        id: "12",
        title: "GeneCure — GNC-889 Evaluation",
        company: "GeneCure",
        asset: "GNC-889",
        type: "Co-development",
        stage: "Phase 1",
        status: "Signed",
    },
];

// Quick insights data
const quickInsights = [
    { text: "Most programs are ", highlight: "non-KRAS", suffix: " and focus on tumor microenvironment or immune modulation" },
    { text: "", highlight: "5/12 opportunities", suffix: " are being developed by private biotechs" },
    { text: "", highlight: "3 assets", suffix: " show clear combination potential with existing IO therapies" },
];

// Pipeline data for chart
const pipelineData = [
    { stage: "Identification", active: 2, onHold: 0, declined: 0, signed: 0 },
    { stage: "Screening", active: 3, onHold: 1, declined: 0, signed: 0 },
    { stage: "Confidential", active: 2, onHold: 1, declined: 1, signed: 0 },
    { stage: "Due Diligence", active: 1, onHold: 0, declined: 0, signed: 0 },
    { stage: "Negotiation", active: 0, onHold: 0, declined: 0, signed: 0 },
    { stage: "Contracting", active: 0, onHold: 0, declined: 0, signed: 1 },
];

// Pipeline Chart Component
const PipelineChart = ({ data, hideDeclined }: { data: typeof pipelineData; hideDeclined: boolean }) => {
    const maxValue = Math.max(...data.map((d) => d.active + d.onHold + (hideDeclined ? 0 : d.declined) + d.signed));

    return (
        <div className="flex items-end gap-3 h-32">
            {data.map((item, index) => {
                const total = item.active + item.onHold + (hideDeclined ? 0 : item.declined) + item.signed;
                const height = maxValue > 0 ? (total / maxValue) * 100 : 0;

                return (
                    <div key={index} className="flex flex-col items-center gap-2 flex-1">
                        <div className="flex flex-col-reverse w-full h-24 rounded overflow-hidden">
                            {item.signed > 0 && (
                                <div
                                    className="bg-brand-500 w-full"
                                    style={{ height: `${(item.signed / total) * height}%` }}
                                />
                            )}
                            {!hideDeclined && item.declined > 0 && (
                                <div
                                    className="bg-error-500 w-full"
                                    style={{ height: `${(item.declined / total) * height}%` }}
                                />
                            )}
                            {item.onHold > 0 && (
                                <div
                                    className="bg-gray-400 w-full"
                                    style={{ height: `${(item.onHold / total) * height}%` }}
                                />
                            )}
                            {item.active > 0 && (
                                <div
                                    className="bg-brand-600 w-full"
                                    style={{ height: `${(item.active / total) * height}%` }}
                                />
                            )}
                        </div>
                        <span className="text-xs text-tertiary text-center truncate w-full">{item.stage}</span>
                    </div>
                );
            })}
        </div>
    );
};

// Inner component that uses search params
function SearchPageContent({ initialQuery }: { initialQuery: string }) {
    const [flowState, setFlowState] = useState<FlowState>(initialQuery ? "processing" : "idle");
    const [query, setQuery] = useState(initialQuery);
    const [inputValue, setInputValue] = useState("");
    const [pageTitle, setPageTitle] = useState("Intelligent search");
    const [autoMode, setAutoMode] = useState<AutoMode>("auto");
    const [showAutoDropdown, setShowAutoDropdown] = useState(false);
    const [hideDeclined, setHideDeclined] = useState(false);
    const [typeFilter, setTypeFilter] = useState("all");
    const [results, setResults] = useState(sampleResults);

    // Simulate search processing
    useEffect(() => {
        if (initialQuery && flowState === "processing") {
            setPageTitle("Phase 1 opportunities in pancreatic cancer");
            const timer = setTimeout(() => {
                setFlowState("complete");
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [initialQuery, flowState]);

    const handleSearch = useCallback(() => {
        if (!inputValue.trim()) return;
        setQuery(inputValue);
        setFlowState("processing");
        setPageTitle("Searching...");

        // Simulate search
        setTimeout(() => {
            setPageTitle("Phase 1 opportunities in pancreatic cancer");
            setFlowState("complete");
        }, 2000);
    }, [inputValue]);

    const handleRetry = () => {
        setFlowState("processing");
        setTimeout(() => {
            setFlowState("complete");
        }, 2000);
    };

    const autoModeLabels: Record<AutoMode, string> = {
        auto: "Auto",
        "my-data": "My data",
        pharmaprojects: "Pharmaprojects",
        cortellis: "Cortellis",
        all: "All",
    };

    return (
        <div className="flex h-dvh flex-col bg-secondary">
            {/* Header */}
            <header className="flex items-center justify-between border-b border-secondary bg-primary px-4 py-3 md:px-6">
                <div className="flex items-center gap-3">
                    <Link href="/ai" className="flex items-center gap-2 text-tertiary transition hover:text-secondary">
                        <ArrowLeft className="size-5" />
                        <span className="text-sm font-medium max-md:hidden">Back</span>
                    </Link>
                    <div className="h-6 w-px bg-border-secondary" />
                    <div className="flex items-center gap-2">
                        {flowState !== "idle" && <InpartLogo className="size-6" />}
                        <h1 className="text-md font-semibold text-primary">{pageTitle}</h1>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <Button color="tertiary" size="sm" iconLeading={Share07} />
                    <CloseButton size="sm" onPress={() => window.history.back()} />
                </div>
            </header>

            {/* Main Content */}
            <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-6 md:px-6">
                    {/* Idle State - Initial prompt */}
                    {flowState === "idle" && (
                        <div className="flex flex-1 flex-col">
                            <div className="mb-6 flex gap-3">
                                <InpartLogo className="size-8 shrink-0" />
                                <div className="flex flex-col gap-1">
                                    <span className="text-sm font-semibold text-primary">Inpart Assistant</span>
                                    <p className="text-md text-secondary">
                                        Ask me anything about your opportunities, companies, or assets. I can search across your database and provide insights.
                                    </p>
                                </div>
                            </div>

                            {/* Suggested queries */}
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    color="tertiary"
                                    size="sm"
                                    onClick={() => {
                                        setInputValue("Show me all new phase 1 opportunities in pancreatic cancer");
                                    }}
                                >
                                    Phase 1 opportunities in pancreatic cancer
                                </Button>
                                <Button
                                    color="tertiary"
                                    size="sm"
                                    onClick={() => {
                                        setInputValue("What companies have we contacted in the last 30 days?");
                                    }}
                                >
                                    Recent company contacts
                                </Button>
                                <Button
                                    color="tertiary"
                                    size="sm"
                                    onClick={() => {
                                        setInputValue("Show me all active in-licensing opportunities");
                                    }}
                                >
                                    Active in-licensing opportunities
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Conversation State */}
                    {flowState !== "idle" && (
                        <div className="flex flex-1 flex-col gap-6">
                            {/* User Message */}
                            <div className="flex justify-end">
                                <div className="flex max-w-lg flex-col items-end gap-2">
                                    <div className="rounded-2xl rounded-br-sm bg-brand-solid px-4 py-3 text-white">
                                        <p className="text-md">{query || "Show me all new phase 1 opportunities in pancreatic cancer"}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Processing State */}
                            {flowState === "processing" && (
                                <div className="flex gap-3">
                                    <InpartLogo className="size-8 shrink-0" />
                                    <div className="flex flex-col gap-3">
                                        <span className="text-sm font-semibold text-primary">Inpart Assistant</span>
                                        <div className="flex items-center gap-3 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                                            <svg className="size-5 animate-spin text-fg-brand-primary" viewBox="0 0 20 20" fill="none">
                                                <circle className="opacity-25" cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" />
                                                <path className="opacity-75" fill="currentColor" d="M10 2a8 8 0 018 8h-2a6 6 0 00-6-6V2z" />
                                            </svg>
                                            <span className="text-md text-secondary">Searching across your database...</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Error State */}
                            {flowState === "error" && (
                                <div className="flex gap-3">
                                    <InpartLogo className="size-8 shrink-0" />
                                    <div className="flex flex-col gap-3">
                                        <span className="text-sm font-semibold text-primary">Inpart Assistant</span>
                                        <div className="flex flex-col gap-3 rounded-xl bg-primary p-4 ring-1 ring-error ring-inset">
                                            <p className="text-md text-secondary">Something went wrong while searching. Please try again.</p>
                                            <Button color="secondary" size="sm" iconLeading={RefreshCw04} onClick={handleRetry}>
                                                Retry
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* No Results State */}
                            {flowState === "no-results" && (
                                <div className="flex gap-3">
                                    <InpartLogo className="size-8 shrink-0" />
                                    <div className="flex flex-col gap-3">
                                        <span className="text-sm font-semibold text-primary">Inpart Assistant</span>
                                        <div className="flex flex-col gap-3">
                                            <p className="text-md text-secondary">
                                                I couldn't find any phase 1 opportunities in pancreatic cancer in your database. Try broadening your search or switching to <strong>All sources</strong> in the input below.
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                <Button color="tertiary" size="sm">
                                                    Try: "All opportunities in oncology"
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Complete State - Results */}
                            {flowState === "complete" && (
                                <div className="flex gap-3">
                                    <InpartLogo className="size-8 shrink-0" />
                                    <div className="flex flex-1 flex-col gap-4">
                                        <span className="text-sm font-semibold text-primary">Inpart Assistant</span>

                                        {/* Summary sentence */}
                                        <p className="text-md text-secondary">
                                            Here are <strong>{results.length} phase 1 opportunities</strong> in pancreatic cancer.
                                        </p>

                                        {/* Quick insights */}
                                        <div className="rounded-lg bg-brand-secondary p-4">
                                            <p className="text-sm font-medium text-brand-primary mb-2">Quick insights:</p>
                                            <ul className="space-y-1.5">
                                                {quickInsights.map((insight, index) => (
                                                    <li key={index} className="text-sm text-secondary flex items-start gap-2">
                                                        <span className="text-brand-primary mt-1">•</span>
                                                        <span>
                                                            {insight.text}
                                                            <strong className="text-primary">{insight.highlight}</strong>
                                                            {insight.suffix}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Results table */}
                                        <div className="rounded-xl bg-primary ring-1 ring-secondary ring-inset overflow-hidden">
                                            <div className="overflow-x-auto">
                                                <table className="w-full">
                                                    <thead>
                                                        <tr className="border-b border-secondary bg-secondary">
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-tertiary">Title</th>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-tertiary">Company</th>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-tertiary">Asset</th>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-tertiary">Type / Stage</th>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-tertiary">Status</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {results.map((result, index) => (
                                                            <tr
                                                                key={result.id}
                                                                className={cx(
                                                                    "border-b border-secondary hover:bg-secondary cursor-pointer transition",
                                                                    index === results.length - 1 && "border-b-0"
                                                                )}
                                                            >
                                                                <td className="px-4 py-3">
                                                                    <span className="text-sm font-medium text-brand-secondary hover:underline truncate block max-w-[200px]">
                                                                        {result.title}
                                                                    </span>
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <div className="flex items-center gap-2">
                                                                        <Building07 className="size-4 text-fg-quaternary" />
                                                                        <span className="text-sm text-secondary">{result.company}</span>
                                                                    </div>
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <div className="flex items-center gap-2">
                                                                        <Briefcase02 className="size-4 text-fg-quaternary" />
                                                                        <span className="text-sm text-secondary">{result.asset}</span>
                                                                    </div>
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <div className="flex flex-col">
                                                                        <span className="text-sm text-primary">{result.type}</span>
                                                                        <span className="text-xs text-tertiary">{result.stage}</span>
                                                                    </div>
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <div className="flex items-center gap-1">
                                                                        <StatusBadge status={result.status} />
                                                                        <ChevronDown className="size-3 text-fg-quaternary" />
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>

                                        {/* Pipeline chart */}
                                        <div className="rounded-xl bg-primary ring-1 ring-secondary ring-inset p-5">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="text-md font-semibold text-primary">Opportunities pipeline</h4>
                                                    <Badge color="gray" size="sm" type="pill-color">
                                                        {results.length}/{results.length}
                                                    </Badge>
                                                    <button className="text-fg-quaternary hover:text-fg-tertiary">
                                                        <InfoCircle className="size-4" />
                                                    </button>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <select
                                                        value={typeFilter}
                                                        onChange={(e) => setTypeFilter(e.target.value)}
                                                        className="text-sm text-secondary bg-transparent border-0 focus:ring-0 cursor-pointer"
                                                    >
                                                        <option value="all">All types</option>
                                                        <option value="in-licensing">In-licensing</option>
                                                        <option value="co-development">Co-development</option>
                                                        <option value="acquisition">Acquisition</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <PipelineChart data={pipelineData} hideDeclined={hideDeclined} />

                                            {/* Legend */}
                                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-secondary">
                                                <div className="flex items-center gap-4">
                                                    <div className="flex items-center gap-1.5">
                                                        <div className="size-3 rounded-sm bg-brand-600" />
                                                        <span className="text-xs text-tertiary">Active</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        <div className="size-3 rounded-sm bg-gray-400" />
                                                        <span className="text-xs text-tertiary">On-Hold</span>
                                                    </div>
                                                    {!hideDeclined && (
                                                        <div className="flex items-center gap-1.5">
                                                            <div className="size-3 rounded-sm bg-error-500" />
                                                            <span className="text-xs text-tertiary">Declined</span>
                                                        </div>
                                                    )}
                                                    <div className="flex items-center gap-1.5">
                                                        <div className="size-3 rounded-sm bg-brand-500" />
                                                        <span className="text-xs text-tertiary">Signed</span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => setHideDeclined(!hideDeclined)}
                                                    className="flex items-center gap-1.5 text-xs text-tertiary hover:text-secondary"
                                                >
                                                    {hideDeclined ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                                                    {hideDeclined ? "Show Declined" : "Hide Declined"}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Source links */}
                                        <div className="flex flex-wrap items-center gap-2 text-sm text-tertiary">
                                            <span>Source:</span>
                                            <Button color="link-color" size="sm" iconTrailing={LinkExternal01}>
                                                Opportunities
                                            </Button>
                                            <Button color="link-color" size="sm" iconTrailing={LinkExternal01}>
                                                Pancreatic cancer
                                            </Button>
                                        </div>

                                        {/* Action bar */}
                                        <div className="flex items-center justify-end gap-1 pt-2 border-t border-secondary">
                                            <Button color="tertiary" size="sm" iconLeading={Copy01} />
                                            <Button color="tertiary" size="sm" iconLeading={ThumbsUp} />
                                            <Button color="tertiary" size="sm" iconLeading={ThumbsDown} />
                                            <Button color="tertiary" size="sm" iconLeading={RefreshCw04} />
                                            <Button color="tertiary" size="sm" iconLeading={DotsHorizontal} />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>

            {/* Bottom Input */}
            <footer className="border-t border-secondary bg-primary px-4 py-4 md:px-6">
                <div className="mx-auto max-w-4xl">
                    <div className="flex items-center gap-2 rounded-xl bg-primary px-4 py-3 shadow-xs ring-1 ring-secondary ring-inset focus-within:ring-2 focus-within:ring-brand">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSearch();
                                }
                            }}
                            placeholder="Ask me anything..."
                            className="min-w-0 flex-1 bg-transparent text-md text-primary outline-none placeholder:text-placeholder"
                        />
                        <div className="flex items-center gap-1">
                            <Button color="tertiary" size="sm" iconLeading={Microphone01} className="text-fg-quaternary" />
                            <Button color="tertiary" size="sm" iconLeading={Paperclip} className="text-fg-quaternary" />
                            <Button
                                color="primary"
                                size="sm"
                                iconLeading={ArrowRight}
                                isDisabled={!inputValue.trim()}
                                onClick={handleSearch}
                            />
                        </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                        <div className="relative">
                            <button
                                onClick={() => setShowAutoDropdown(!showAutoDropdown)}
                                className="flex items-center gap-1 text-sm text-tertiary hover:text-secondary"
                            >
                                <Badge color="gray" size="sm" type="modern">
                                    {autoModeLabels[autoMode]}
                                </Badge>
                                <ChevronDown className="size-3" />
                            </button>
                            {showAutoDropdown && (
                                <div className="absolute bottom-full left-0 mb-2 w-40 rounded-lg bg-primary shadow-lg ring-1 ring-secondary overflow-hidden z-10">
                                    {(Object.keys(autoModeLabels) as AutoMode[]).map((mode) => (
                                        <button
                                            key={mode}
                                            onClick={() => {
                                                setAutoMode(mode);
                                                setShowAutoDropdown(false);
                                            }}
                                            className={cx(
                                                "w-full px-3 py-2 text-left text-sm transition",
                                                autoMode === mode
                                                    ? "bg-brand-secondary text-brand-primary"
                                                    : "text-secondary hover:bg-secondary"
                                            )}
                                        >
                                            {autoModeLabels[mode]}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <p className="text-xs text-quaternary">AI content may be inaccurate. Read terms</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

// Wrapper component that reads search params
function SearchPageWrapper() {
    const searchParams = useSearchParams();
    const initialQuery = searchParams.get("q") || "";

    return <SearchPageContent initialQuery={initialQuery} />;
}

// Loading fallback component
function SearchPageLoading() {
    return (
        <div className="flex h-dvh flex-col bg-secondary">
            <header className="flex items-center justify-between border-b border-secondary bg-primary px-4 py-3 md:px-6">
                <div className="flex items-center gap-3">
                    <div className="h-5 w-5 rounded-full bg-gray-200 animate-pulse" />
                    <div className="h-6 w-32 rounded bg-gray-200 animate-pulse" />
                </div>
            </header>
            <main className="flex flex-1 items-center justify-center">
                <svg className="size-8 animate-spin text-fg-brand-primary" viewBox="0 0 20 20" fill="none">
                    <circle className="opacity-25" cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" />
                    <path className="opacity-75" fill="currentColor" d="M10 2a8 8 0 018 8h-2a6 6 0 00-6-6V2z" />
                </svg>
            </main>
        </div>
    );
}

// Default export with Suspense boundary
export default function SearchPage() {
    return (
        <Suspense fallback={<SearchPageLoading />}>
            <SearchPageWrapper />
        </Suspense>
    );
}
