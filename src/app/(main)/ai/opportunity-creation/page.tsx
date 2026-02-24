"use client";

import { useState, useEffect, useCallback } from "react";
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle,
    ChevronDown,
    Paperclip,
    Share07,
    Stars01,
    UploadCloud02,
    X,
    XCircle,
    Building07,
    Target04,
    Briefcase02,
    LinkExternal01,
    Microphone01,
    Plus,
    Eye,
    Copy01,
    RefreshCcw01,
    StopCircle,
    RefreshCw04,
} from "@untitledui/icons";
import { FileIcon } from "@untitledui/file-icons";
import Link from "next/link";
import { Button } from "@/components/base/buttons/button";
import { CloseButton } from "@/components/base/buttons/close-button";
import { Badge, BadgeWithIcon } from "@/components/base/badges/badges";
import { Avatar } from "@/components/base/avatar/avatar";
import { FeaturedIcon } from "@/components/foundations/featured-icon/featured-icon";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { Tabs } from "@/components/application/tabs/tabs";
import { cx } from "@/utils/cx";

// Demo flow states
type FlowState = "upload" | "processing" | "stopped" | "complete" | "creating" | "success";

// Demo scenario types
type DemoScenario = "matched" | "no-match";

// Undo countdown duration in seconds
const UNDO_COUNTDOWN_SECONDS = 10;

// Inpart AI Logo Component
const InpartLogo = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="32" height="32" rx="16" fill="url(#gradient-small)" />
        <path
            d="M16 8C11.582 8 8 11.582 8 16s3.582 8 8 8 8-3.582 8-8-3.582-8-8-8zm0 14.4a6.4 6.4 0 110-12.8 6.4 6.4 0 010 12.8z"
            fill="white"
        />
        <circle cx="16" cy="16" r="3.2" fill="white" />
        <defs>
            <linearGradient id="gradient-small" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7F56D9" />
                <stop offset="1" stopColor="#9E77ED" />
            </linearGradient>
        </defs>
    </svg>
);

// Processing step component
interface ProcessingStepProps {
    label: string;
    status: "pending" | "in_progress" | "completed" | "failed";
}

const ProcessingStep = ({ label, status }: ProcessingStepProps) => {
    return (
        <div className="flex items-center gap-3 py-1">
            {status === "pending" && <div className="size-4 rounded-full bg-quaternary" />}
            {status === "in_progress" && (
                <svg className="size-4 animate-spin text-fg-brand-primary" viewBox="0 0 16 16" fill="none">
                    <circle className="opacity-25" cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" />
                    <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M8 2a6 6 0 016 6h-2a4 4 0 00-4-4V2z"
                    />
                </svg>
            )}
            {status === "completed" && <CheckCircle className="size-4 text-fg-success-primary" />}
            {status === "failed" && <XCircle className="size-4 text-fg-error-primary" />}
            <span
                className={cx(
                    "text-sm",
                    status === "in_progress" && "font-medium text-primary",
                    status === "completed" && "text-tertiary",
                    status === "pending" && "text-quaternary",
                    status === "failed" && "text-error-primary",
                )}
            >
                {label}
            </span>
        </div>
    );
};

// Confidence badge component with rationale tooltip
interface ConfidenceBadgeProps {
    confidence: number;
    rationale?: string;
}

const ConfidenceBadge = ({ confidence, rationale }: ConfidenceBadgeProps) => {
    const [showTooltip, setShowTooltip] = useState(false);
    const color = confidence >= 80 ? "success" : confidence >= 50 ? "warning" : "error";

    return (
        <div className="relative">
            <button
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                onClick={() => setShowTooltip(!showTooltip)}
                className="cursor-help"
            >
                <Badge color={color} size="sm" type="pill-color">
                    {confidence}% match
                </Badge>
            </button>
            {/* Tooltip with rationale */}
            {showTooltip && rationale && (
                <div className="absolute right-0 top-full z-10 mt-1 w-64 rounded-lg bg-primary-solid p-3 text-xs text-white shadow-lg">
                    <p>{rationale}</p>
                    <div className="absolute -top-1 right-4 size-2 rotate-45 bg-primary-solid" />
                </div>
            )}
        </div>
    );
};

// Form field with match indicator
interface FormFieldProps {
    label: string;
    value: string;
    confidence?: number;
    rationale?: string;
    isRequired?: boolean;
    isEmpty?: boolean;
    isAIGenerated?: boolean;
    icon?: React.FC<{ className?: string }>;
    onValueChange?: (value: string) => void;
}

const FormField = ({ label, value, confidence, rationale, isRequired, isEmpty, isAIGenerated, icon: Icon, onValueChange }: FormFieldProps) => {
    // Show inline rationale for low confidence (< 80%)
    const showInlineRationale = confidence && confidence < 80 && rationale;

    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1">
                <span className="text-sm font-medium text-secondary">{label}</span>
                {isRequired && <span className="text-error-primary">*</span>}
            </div>
            <div
                className={cx(
                    "rounded-lg bg-primary shadow-xs ring-1 ring-inset transition duration-100 ease-linear",
                    isEmpty ? "ring-2 ring-warning" : "ring-primary",
                )}
            >
                <div className="flex items-center gap-2 px-3 py-2.5">
                    {Icon && <Icon className="size-5 shrink-0 text-fg-quaternary" />}
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                        {isEmpty ? (
                            <span className="text-md text-placeholder">No match found — search or create new</span>
                        ) : (
                            <>
                                <span className="truncate text-md text-primary">{value}</span>
                                {isAIGenerated && (
                                    <Badge color="brand" size="sm" type="pill-color">
                                        AI
                                    </Badge>
                                )}
                            </>
                        )}
                    </div>
                    {confidence !== undefined && !isEmpty && <ConfidenceBadge confidence={confidence} rationale={rationale} />}
                    <ChevronDown className="size-4 shrink-0 text-fg-quaternary" />
                </div>
                {/* Inline rationale for low confidence matches */}
                {showInlineRationale && (
                    <div className="border-t border-secondary px-3 py-2">
                        <p className="text-xs text-tertiary">{rationale}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

// File chip component
interface FileChipProps {
    filename: string;
    onRemove?: () => void;
    showEdit?: boolean;
}

const FileChip = ({ filename, onRemove, showEdit }: FileChipProps) => {
    const extension = filename.split(".").pop()?.toLowerCase() || "pdf";

    return (
        <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 ring-1 ring-secondary ring-inset">
            <FileIcon type={extension as any} theme="light" className="size-8 shrink-0" />
            <span className="text-sm font-medium text-secondary">{filename}</span>
            {showEdit && (
                <button className="flex size-5 items-center justify-center rounded text-fg-quaternary transition hover:bg-primary_hover hover:text-fg-quaternary_hover">
                    <span className="text-sm">✏️</span>
                </button>
            )}
            {onRemove && (
                <button
                    onClick={onRemove}
                    className="flex size-5 items-center justify-center rounded text-fg-quaternary transition hover:bg-primary_hover hover:text-fg-quaternary_hover"
                >
                    <X className="size-4" />
                </button>
            )}
        </div>
    );
};

// Form data for different scenarios
const matchedFormData = {
    opportunityName: "OncoNexa Therapeutics — ONX-4521",
    status: "Active",
    company: "OncoNexa Therapeutics",
    companyMatched: true,
    companyExtracted: "OncoNexa Therapeutics",
    companyRationale: "Matched from page 1: 'OncoNexa Therapeutics is a clinical-stage biopharmaceutical company...'",
    initiative: "Oncology",
    initiativeMatched: true,
    initiativeExtracted: "Oncology",
    initiativeRationale: "Matched based on therapeutic area mentioned on page 2: 'focused on novel oncology treatments'",
    asset: "ONX-4521",
    assetMatched: true,
    assetRationale: "Matched from page 3: 'Lead candidate ONX-4521 is currently in Phase 2 trials'",
    opportunityType: "In-licensing",
    opportunityTypeRationale: "Inferred from page 5: 'seeking strategic partnerships for in-licensing opportunities'",
    companyConfidence: 100,
    initiativeConfidence: 92,
    assetConfidence: 88,
    opportunityTypeConfidence: 85,
};

const noMatchFormData = {
    opportunityName: "NovaCure Biosciences — NVC-201",
    status: "Active",
    company: "", // Not found in database
    companyMatched: false,
    companyExtracted: "NovaCure Biosciences", // What AI extracted from document
    companyRationale: "",
    initiative: "", // Not found
    initiativeMatched: false,
    initiativeExtracted: "Immuno-oncology",
    initiativeRationale: "",
    asset: "NVC-201",
    assetMatched: true,
    assetRationale: "Matched from page 2: 'NVC-201 is our lead immunotherapy candidate'",
    opportunityType: "In-licensing",
    opportunityTypeRationale: "Inferred from partnership intent mentioned on page 4",
    companyConfidence: 0,
    initiativeConfidence: 0,
    assetConfidence: 72,
    opportunityTypeConfidence: 85,
};

export default function OpportunityCreationPage() {
    const [flowState, setFlowState] = useState<FlowState>("upload");
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [additionalInstructions, setAdditionalInstructions] = useState("");
    const [processingSteps, setProcessingSteps] = useState<ProcessingStepProps[]>([]);
    const [isDraggingOver, setIsDraggingOver] = useState(false);
    const [pageTitle, setPageTitle] = useState("Opportunity creation");

    // Demo scenario toggle
    const [demoScenario, setDemoScenario] = useState<DemoScenario>("matched");

    // Form state based on scenario
    const [formData, setFormData] = useState(matchedFormData);

    // Undo countdown state
    const [undoCountdown, setUndoCountdown] = useState(UNDO_COUNTDOWN_SECONDS);
    const [canUndo, setCanUndo] = useState(true);

    // Processing interval ref for stop functionality
    const [processingInterval, setProcessingInterval] = useState<NodeJS.Timeout | null>(null);

    // Keep document attached state for "create another"
    const [keepDocument, setKeepDocument] = useState(false);

    const steps = [
        "Reading document structure...",
        "Extracting entities and metadata...",
        "Identifying companies and assets...",
        "Mapping extracted data to database...",
        "Validating non-confidential classification...",
    ];

    // Simulate processing
    const startProcessing = useCallback(() => {
        setFlowState("processing");

        // Set form data and page title based on scenario
        if (demoScenario === "matched") {
            setFormData(matchedFormData);
            setPageTitle("OncoNexa Therapeutics");
        } else {
            setFormData(noMatchFormData);
            setPageTitle("NovaCure Biosciences");
        }

        let currentStep = 0;
        setProcessingSteps([{ label: steps[0], status: "in_progress" }]);

        const interval = setInterval(() => {
            currentStep++;
            if (currentStep < steps.length) {
                setProcessingSteps((prev) => [
                    ...prev.map((s, i) => (i === prev.length - 1 ? { ...s, status: "completed" as const } : s)),
                    { label: steps[currentStep], status: "in_progress" },
                ]);
            } else {
                setProcessingSteps((prev) =>
                    prev.map((s, i) => (i === prev.length - 1 ? { ...s, status: "completed" as const } : s))
                );
                setTimeout(() => setFlowState("complete"), 500);
                clearInterval(interval);
                setProcessingInterval(null);
            }
        }, 1500);

        setProcessingInterval(interval);
        return () => clearInterval(interval);
    }, [demoScenario]);

    // Stop processing
    const handleStopProcessing = useCallback(() => {
        if (processingInterval) {
            clearInterval(processingInterval);
            setProcessingInterval(null);
        }
        setFlowState("stopped");
    }, [processingInterval]);

    const handleFileSelect = (file: File) => {
        setUploadedFile(file);
    };

    const handleSubmit = () => {
        if (uploadedFile) {
            startProcessing();
        }
    };

    const handleCreateOpportunity = () => {
        setFlowState("creating");
        // Simulate creating opportunity
        setTimeout(() => {
            setFlowState("success");
            setCanUndo(true);
            setUndoCountdown(UNDO_COUNTDOWN_SECONDS);

            // Start undo countdown
            const countdownInterval = setInterval(() => {
                setUndoCountdown((prev) => {
                    if (prev <= 1) {
                        clearInterval(countdownInterval);
                        setCanUndo(false);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }, 1500);
    };

    const handleUndo = () => {
        // Return to form with previous values
        setFlowState("complete");
        setCanUndo(false);
    };

    const handleCreateAnother = () => {
        // Clear undo ability
        setCanUndo(false);

        // Reset to upload state but optionally keep document
        setFlowState("upload");
        setKeepDocument(true); // Keep the document attached
        setAdditionalInstructions("");
        setProcessingSteps([]);
        setPageTitle("Opportunity creation");
        setFormData(matchedFormData);
    };

    const handleViewOpportunity = () => {
        // Clear undo ability when user takes forward action
        setCanUndo(false);
        // In real app, navigate to opportunity detail page
        alert("Navigating to opportunity detail page...");
    };

    // Check if form has empty required fields
    const hasEmptyRequiredFields = !formData.companyMatched || !formData.initiativeMatched;

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDraggingOver(false);
        const file = e.dataTransfer.files[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDraggingOver(true);
    };

    const handleDragLeave = () => {
        setIsDraggingOver(false);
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
                        {flowState !== "upload" && <InpartLogo className="size-6" />}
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
                <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 md:px-6">
                    {/* Upload State */}
                    {flowState === "upload" && (
                        <div className="flex flex-1 flex-col">
                            {/* Demo Scenario Toggle */}
                            <div className="mb-4 rounded-lg bg-warning-secondary p-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-medium text-warning-primary">Demo Mode:</span>
                                        <span className="text-xs text-tertiary">Select scenario to demonstrate</span>
                                    </div>
                                    <div className="flex items-center gap-1 rounded-lg bg-primary p-1 ring-1 ring-secondary ring-inset">
                                        <button
                                            onClick={() => setDemoScenario("matched")}
                                            className={cx(
                                                "rounded-md px-3 py-1 text-xs font-medium transition",
                                                demoScenario === "matched"
                                                    ? "bg-brand-solid text-white"
                                                    : "text-tertiary hover:text-secondary"
                                            )}
                                        >
                                            All matched
                                        </button>
                                        <button
                                            onClick={() => setDemoScenario("no-match")}
                                            className={cx(
                                                "rounded-md px-3 py-1 text-xs font-medium transition",
                                                demoScenario === "no-match"
                                                    ? "bg-brand-solid text-white"
                                                    : "text-tertiary hover:text-secondary"
                                            )}
                                        >
                                            No company match
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Assistant Message */}
                            <div className="mb-6 flex gap-3">
                                <InpartLogo className="size-8 shrink-0" />
                                <div className="flex flex-col gap-1">
                                    <span className="text-sm font-semibold text-primary">Inpart Assistant</span>
                                    <p className="text-md text-secondary">
                                        {keepDocument && uploadedFile
                                            ? "Same document attached — upload a new one or submit again to create another opportunity from it."
                                            : "Upload a document and I'll extract the information to create an opportunity."}
                                    </p>
                                </div>
                            </div>

                            {/* Upload Zone */}
                            <div
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                className={cx(
                                    "flex flex-col items-center gap-4 rounded-xl border-2 border-dashed bg-primary px-6 py-8 transition duration-100 ease-linear",
                                    isDraggingOver ? "border-brand bg-brand-secondary" : "border-secondary",
                                )}
                            >
                                <FeaturedIcon icon={UploadCloud02} color="gray" theme="modern" size="lg" />
                                <div className="flex flex-col items-center gap-2 text-center">
                                    <p className="text-md font-medium text-secondary">Drop your file(s) here</p>
                                    <p className="text-xs text-tertiary">PDF, PPTX, DOCX · Min 1kb, Max 25MB</p>
                                </div>
                                <Button
                                    color="secondary"
                                    size="sm"
                                    onClick={() => document.getElementById("file-input")?.click()}
                                >
                                    Browse files
                                </Button>
                                <input
                                    id="file-input"
                                    type="file"
                                    accept=".pdf,.pptx,.docx"
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) handleFileSelect(file);
                                    }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Conversation State (Processing + Stopped + Complete + Creating + Success) */}
                    {(flowState === "processing" || flowState === "stopped" || flowState === "complete" || flowState === "creating" || flowState === "success") && (
                        <div className="flex flex-1 flex-col gap-6">
                            {/* User Message */}
                            <div className="flex justify-end">
                                <div className="flex max-w-md flex-col items-end gap-2">
                                    <div className="rounded-2xl rounded-br-sm bg-brand-solid px-4 py-3 text-white">
                                        <p className="text-md">
                                            {additionalInstructions || "Create an opportunity from this document."}
                                        </p>
                                    </div>
                                    {uploadedFile && (
                                        <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 ring-1 ring-secondary ring-inset">
                                            <FileIcon type="pdf" theme="light" className="size-6 shrink-0" />
                                            <span className="text-sm font-medium text-secondary">{uploadedFile.name}</span>
                                            <button className="flex size-5 items-center justify-center rounded text-fg-quaternary transition hover:bg-primary_hover hover:text-fg-quaternary_hover">
                                                <span className="text-xs">✏️</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Assistant Processing Message */}
                            {flowState === "processing" && (
                                <div className="flex gap-3">
                                    <InpartLogo className="size-8 shrink-0" />
                                    <div className="flex flex-col gap-3">
                                        <span className="text-sm font-semibold text-primary">Inpart Assistant</span>
                                        <div className="flex flex-col gap-1 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                                            <p className="mb-2 text-xs text-tertiary">This usually takes 10–20 seconds</p>
                                            {processingSteps.map((step, index) => (
                                                <ProcessingStep key={index} {...step} />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Stopped State */}
                            {flowState === "stopped" && (
                                <div className="flex gap-3">
                                    <InpartLogo className="size-8 shrink-0" />
                                    <div className="flex flex-col gap-3">
                                        <span className="text-sm font-semibold text-primary">Inpart Assistant</span>
                                        {/* Show frozen processing steps */}
                                        <div className="flex flex-col gap-1 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset opacity-60">
                                            {processingSteps.map((step, index) => (
                                                <ProcessingStep key={index} {...step} />
                                            ))}
                                        </div>
                                        {/* Stopped message */}
                                        <div className="flex items-start gap-3 rounded-lg bg-secondary p-3">
                                            <StopCircle className="size-5 shrink-0 text-fg-tertiary" />
                                            <div className="flex flex-col gap-1">
                                                <span className="text-sm font-medium text-secondary">Stopped</span>
                                                <span className="text-sm text-tertiary">
                                                    The document is still attached — you can resubmit or change your instructions.
                                                </span>
                                            </div>
                                        </div>
                                        {/* Retry button */}
                                        <div className="flex gap-2">
                                            <Button
                                                color="secondary"
                                                size="sm"
                                                iconLeading={RefreshCw04}
                                                onClick={() => startProcessing()}
                                            >
                                                Try again
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Assistant Complete Message + Form */}
                            {flowState === "complete" && (
                                <div className="flex gap-3">
                                    <InpartLogo className="size-8 shrink-0" />
                                    <div className="flex flex-1 flex-col gap-4">
                                        <span className="text-sm font-semibold text-primary">Inpart Assistant</span>

                                        {/* AI Response Text - varies based on match scenario */}
                                        {formData.companyMatched ? (
                                            <p className="text-md text-secondary">
                                                I've analyzed the {pageTitle} document and found matching information in your database.
                                                Review the details below and adjust as needed.
                                            </p>
                                        ) : (
                                            <div className="flex flex-col gap-2">
                                                <p className="text-md text-secondary">
                                                    I found a document from <strong>{formData.companyExtracted}</strong>, but this company doesn't exist in your database yet. A new company record will be created when you confirm.
                                                </p>
                                                <p className="text-md text-secondary">
                                                    Please review all fields before proceeding — some couldn't be matched and need your input.
                                                </p>
                                            </div>
                                        )}

                                        {/* Warning banner for no-match scenario */}
                                        {hasEmptyRequiredFields && (
                                            <div className="flex items-start gap-3 rounded-lg bg-warning-secondary p-3">
                                                <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-warning-solid">
                                                    <span className="text-xs text-white">!</span>
                                                </div>
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-sm font-medium text-warning-primary">Some fields need attention</span>
                                                    <span className="text-sm text-tertiary">
                                                        Required fields marked with amber borders couldn't be matched. Search for existing records or create new ones.
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Opportunity Preview Card */}
                                        <div className="rounded-xl bg-primary ring-1 ring-secondary ring-inset">
                                            <div className="border-b border-secondary px-5 py-4">
                                                <h3 className="text-lg font-semibold text-primary">Opportunity preview</h3>
                                            </div>

                                            <div className="flex flex-col gap-4 p-5">
                                                {/* Form Fields */}
                                                <FormField
                                                    label="Opportunity name"
                                                    value={formData.opportunityName}
                                                    isRequired
                                                    isAIGenerated
                                                    icon={Stars01}
                                                />

                                                <div className="grid gap-4 md:grid-cols-2">
                                                    <FormField
                                                        label="Status"
                                                        value={formData.status}
                                                        isRequired
                                                    />
                                                    <FormField
                                                        label="Opportunity type"
                                                        value={formData.opportunityType}
                                                        confidence={formData.opportunityTypeConfidence}
                                                        rationale={formData.opportunityTypeRationale}
                                                    />
                                                </div>

                                                {/* Company Field - with empty state handling */}
                                                {formData.companyMatched ? (
                                                    <FormField
                                                        label="Company"
                                                        value={formData.company}
                                                        isRequired
                                                        confidence={formData.companyConfidence}
                                                        rationale={formData.companyRationale}
                                                        icon={Building07}
                                                    />
                                                ) : (
                                                    <div className="flex flex-col gap-1.5">
                                                        <div className="flex items-center gap-1">
                                                            <span className="text-sm font-medium text-secondary">Company</span>
                                                            <span className="text-error-primary">*</span>
                                                        </div>
                                                        <div className="rounded-lg bg-primary shadow-xs ring-2 ring-warning ring-inset">
                                                            <div className="flex items-center gap-2 px-3 py-2.5">
                                                                <Building07 className="size-5 shrink-0 text-fg-quaternary" />
                                                                <span className="flex-1 text-md text-placeholder">No match found — search or create new</span>
                                                                <ChevronDown className="size-4 shrink-0 text-fg-quaternary" />
                                                            </div>
                                                            {/* Extracted value hint */}
                                                            <div className="border-t border-secondary px-3 py-2">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-xs text-tertiary">
                                                                        Extracted: <strong className="text-secondary">{formData.companyExtracted}</strong>
                                                                    </span>
                                                                    <Button color="link-color" size="sm" iconLeading={Plus}>
                                                                        Create new company
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Initiative Field - with empty state handling */}
                                                {formData.initiativeMatched ? (
                                                    <FormField
                                                        label="Initiative"
                                                        value={formData.initiative}
                                                        isRequired
                                                        confidence={formData.initiativeConfidence}
                                                        rationale={formData.initiativeRationale}
                                                        icon={Target04}
                                                    />
                                                ) : (
                                                    <div className="flex flex-col gap-1.5">
                                                        <div className="flex items-center gap-1">
                                                            <span className="text-sm font-medium text-secondary">Initiative</span>
                                                            <span className="text-error-primary">*</span>
                                                        </div>
                                                        <div className="rounded-lg bg-primary shadow-xs ring-2 ring-warning ring-inset">
                                                            <div className="flex items-center gap-2 px-3 py-2.5">
                                                                <Target04 className="size-5 shrink-0 text-fg-quaternary" />
                                                                <span className="flex-1 text-md text-placeholder">No match found — search or create new</span>
                                                                <ChevronDown className="size-4 shrink-0 text-fg-quaternary" />
                                                            </div>
                                                            {/* Extracted value hint */}
                                                            <div className="border-t border-secondary px-3 py-2">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-xs text-tertiary">
                                                                        Extracted: <strong className="text-secondary">{formData.initiativeExtracted}</strong>
                                                                    </span>
                                                                    <Button color="link-color" size="sm" iconLeading={Plus}>
                                                                        Create new initiative
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Asset Field with Tabs */}
                                                <div className="flex flex-col gap-1.5">
                                                    <div className="flex items-center gap-1">
                                                        <span className="text-sm font-medium text-secondary">Asset</span>
                                                        <span className="text-error-primary">*</span>
                                                    </div>
                                                    <div className="rounded-lg bg-primary shadow-xs ring-1 ring-primary ring-inset">
                                                        <div className="flex items-center gap-2 px-3 py-2.5">
                                                            <Briefcase02 className="size-5 shrink-0 text-fg-quaternary" />
                                                            <span className="flex-1 truncate text-md text-primary">{formData.asset}</span>
                                                            <ConfidenceBadge confidence={formData.assetConfidence} rationale={formData.assetRationale} />
                                                            <ChevronDown className="size-4 shrink-0 text-fg-quaternary" />
                                                        </div>
                                                        <div className="border-t border-secondary px-3 py-2">
                                                            <div className="flex gap-2">
                                                                <Badge color="brand" size="sm" type="pill-color">
                                                                    My data
                                                                </Badge>
                                                                <Badge color="gray" size="sm" type="pill-color">
                                                                    Pharmaprojects
                                                                    <span className="ml-1 text-xs">4</span>
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Additional Information Expandable */}
                                                <details className="group">
                                                    <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium text-brand-secondary">
                                                        <ChevronDown className="size-4 transition group-open:rotate-180" />
                                                        Additional information
                                                    </summary>
                                                    <div className="mt-3 rounded-lg bg-secondary p-4">
                                                        <p className="text-sm text-tertiary">
                                                            No additional information extracted from the document.
                                                        </p>
                                                    </div>
                                                </details>
                                            </div>

                                            {/* Form Actions */}
                                            <div className="flex items-center justify-between border-t border-secondary px-5 py-4">
                                                <Button color="tertiary" size="md">
                                                    Cancel
                                                </Button>
                                                <div className="flex items-center gap-2">
                                                    {hasEmptyRequiredFields && (
                                                        <span className="text-xs text-tertiary">Fill required fields to continue</span>
                                                    )}
                                                    <Button
                                                        color="primary"
                                                        size="md"
                                                        onClick={handleCreateOpportunity}
                                                        isDisabled={hasEmptyRequiredFields}
                                                    >
                                                        Create opportunity
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Source Links */}
                                        <div className="flex flex-wrap items-center gap-2 text-sm text-tertiary">
                                            <span>Source:</span>
                                            <Button color="link-color" size="sm" iconTrailing={LinkExternal01}>
                                                Opportunities
                                            </Button>
                                            {formData.companyMatched && (
                                                <Button color="link-color" size="sm" iconTrailing={LinkExternal01}>
                                                    {formData.company}
                                                </Button>
                                            )}
                                            {formData.initiativeMatched && (
                                                <Button color="link-color" size="sm" iconTrailing={LinkExternal01}>
                                                    {formData.initiative}
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Creating State */}
                            {flowState === "creating" && (
                                <div className="flex gap-3">
                                    <InpartLogo className="size-8 shrink-0" />
                                    <div className="flex flex-col gap-3">
                                        <span className="text-sm font-semibold text-primary">Inpart Assistant</span>
                                        <div className="flex items-center gap-3 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                                            <svg className="size-5 animate-spin text-fg-brand-primary" viewBox="0 0 20 20" fill="none">
                                                <circle className="opacity-25" cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" />
                                                <path
                                                    className="opacity-75"
                                                    fill="currentColor"
                                                    d="M10 2a8 8 0 018 8h-2a6 6 0 00-6-6V2z"
                                                />
                                            </svg>
                                            <span className="text-md text-secondary">Creating your opportunity...</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Success State */}
                            {flowState === "success" && (
                                <div className="flex gap-3">
                                    <InpartLogo className="size-8 shrink-0" />
                                    <div className="flex flex-1 flex-col gap-4">
                                        <span className="text-sm font-semibold text-primary">Inpart Assistant</span>

                                        {/* Success Message */}
                                        <p className="text-md text-secondary">
                                            Great! I've successfully created the opportunity. You can now view it in your opportunities list or continue working with me.
                                        </p>

                                        {/* Success Card */}
                                        <div className="rounded-xl bg-primary ring-1 ring-secondary ring-inset">
                                            {/* Success Header */}
                                            <div className="flex items-center gap-3 border-b border-secondary px-5 py-4">
                                                <div className="flex size-10 items-center justify-center rounded-full bg-success-secondary">
                                                    <CheckCircle className="size-5 text-fg-success-primary" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <h3 className="text-lg font-semibold text-primary">Opportunity created</h3>
                                                    <p className="text-sm text-tertiary">Added to your opportunities list</p>
                                                </div>
                                            </div>

                                            {/* Created Opportunity Details */}
                                            <div className="flex flex-col gap-3 p-5">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex flex-col gap-1">
                                                        <h4 className="text-md font-semibold text-primary">{formData.opportunityName}</h4>
                                                        <div className="flex items-center gap-2 text-sm text-tertiary">
                                                            <span>{formData.company}</span>
                                                            <span>·</span>
                                                            <span>{formData.initiative}</span>
                                                            <span>·</span>
                                                            <span>{formData.opportunityType}</span>
                                                        </div>
                                                    </div>
                                                    <Badge color="success" size="sm" type="pill-color">
                                                        {formData.status}
                                                    </Badge>
                                                </div>

                                                {/* Quick Info Grid */}
                                                <div className="mt-2 grid grid-cols-2 gap-3 rounded-lg bg-secondary p-3">
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="text-xs text-tertiary">Asset</span>
                                                        <span className="text-sm font-medium text-primary">{formData.asset}</span>
                                                    </div>
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="text-xs text-tertiary">Created</span>
                                                        <span className="text-sm font-medium text-primary">Just now</span>
                                                    </div>
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="text-xs text-tertiary">ID</span>
                                                        <span className="text-sm font-medium text-primary">OPP-2024-0847</span>
                                                    </div>
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="text-xs text-tertiary">Owner</span>
                                                        <span className="text-sm font-medium text-primary">You</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Success Actions */}
                                            <div className="flex items-center justify-between border-t border-secondary px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    {canUndo ? (
                                                        <Button
                                                            color="tertiary"
                                                            size="md"
                                                            iconLeading={RefreshCcw01}
                                                            onClick={handleUndo}
                                                        >
                                                            <span className="flex items-center gap-2">
                                                                Undo
                                                                <span className="flex size-5 items-center justify-center rounded-full bg-tertiary text-xs font-medium text-primary">
                                                                    {undoCountdown}
                                                                </span>
                                                            </span>
                                                        </Button>
                                                    ) : (
                                                        <Button color="tertiary" size="md" iconLeading={Copy01}>
                                                            Copy link
                                                        </Button>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Button color="secondary" size="md" iconLeading={Plus} onClick={handleCreateAnother}>
                                                        Create another
                                                    </Button>
                                                    <Button color="primary" size="md" iconLeading={Eye} onClick={handleViewOpportunity}>
                                                        View opportunity
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* What's Next Section */}
                                        <div className="flex flex-col gap-2">
                                            <p className="text-sm font-medium text-secondary">What would you like to do next?</p>
                                            <div className="flex flex-wrap gap-2">
                                                <Button color="tertiary" size="sm">
                                                    Add notes to this opportunity
                                                </Button>
                                                <Button color="tertiary" size="sm">
                                                    Schedule a follow-up
                                                </Button>
                                                <Button color="tertiary" size="sm">
                                                    Assign team members
                                                </Button>
                                            </div>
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
                <div className="mx-auto max-w-3xl">
                    {/* File chip appears above input when in upload state */}
                    {flowState === "upload" && uploadedFile && (
                        <div className="mb-3">
                            <FileChip filename={uploadedFile.name} onRemove={() => setUploadedFile(null)} />
                        </div>
                    )}

                    <div className="flex items-center gap-2 rounded-xl bg-primary px-4 py-3 shadow-xs ring-1 ring-secondary ring-inset focus-within:ring-2 focus-within:ring-brand">
                        <input
                            type="text"
                            value={additionalInstructions}
                            onChange={(e) => setAdditionalInstructions(e.target.value)}
                            placeholder={flowState === "upload" ? "Additional instructions... (optional)" : "Ask me anything..."}
                            className="min-w-0 flex-1 bg-transparent text-md text-primary outline-none placeholder:text-placeholder"
                        />
                        <div className="flex items-center gap-1">
                            {flowState !== "upload" && flowState !== "processing" && (
                                <Button color="tertiary" size="sm" iconLeading={Microphone01} className="text-fg-quaternary" />
                            )}
                            {flowState !== "processing" && (
                                <Button color="tertiary" size="sm" iconLeading={Paperclip} className="text-fg-quaternary" />
                            )}
                            {flowState === "processing" ? (
                                <Button
                                    color="secondary"
                                    size="sm"
                                    iconLeading={StopCircle}
                                    onClick={handleStopProcessing}
                                >
                                    Stop
                                </Button>
                            ) : (
                                <Button
                                    color="primary"
                                    size="sm"
                                    iconLeading={ArrowRight}
                                    isDisabled={(flowState === "upload" || flowState === "stopped") && !uploadedFile}
                                    onClick={handleSubmit}
                                />
                            )}
                        </div>
                    </div>
                    {flowState !== "upload" && (
                        <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Badge color="gray" size="sm" type="modern">
                                    Auto
                                </Badge>
                                <ChevronDown className="size-3 text-fg-quaternary" />
                            </div>
                            <p className="text-xs text-quaternary">AI content may be inaccurate. Read terms</p>
                        </div>
                    )}
                </div>
            </footer>
        </div>
    );
}
