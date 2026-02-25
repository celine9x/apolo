"use client";

import { useRef, useState } from "react";
import { ArrowRight, File06, Paperclip, SearchLg, Stars01, X } from "@untitledui/icons";
import { FileIcon } from "@untitledui/file-icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/buttons/button";
import { Badge } from "@/components/base/badges/badges";
import { cx } from "@/utils/cx";

const InpartLogo = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="20" fill="url(#gradient)" />
        <path
            d="M20 10C14.477 10 10 14.477 10 20s4.477 10 10 10 10-4.477 10-10-4.477-10-10-10zm0 18a8 8 0 110-16 8 8 0 010 16z"
            fill="white"
        />
        <circle cx="20" cy="20" r="4" fill="white" />
        <defs>
            <linearGradient id="gradient" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7F56D9" />
                <stop offset="1" stopColor="#9E77ED" />
            </linearGradient>
        </defs>
    </svg>
);

interface FeatureCardProps {
    icon: React.FC<{ className?: string }>;
    title: string;
    description: string;
    href?: string;
    onClick?: () => void;
    comingSoon?: boolean;
}

const FeatureCard = ({ icon: Icon, title, description, href, onClick, comingSoon }: FeatureCardProps) => {
    const content = (
        <div
            className={cx(
                "group flex flex-col gap-3 rounded-xl bg-primary p-5 ring-1 ring-secondary transition duration-100 ease-linear ring-inset",
                !comingSoon && "cursor-pointer hover:ring-brand hover:shadow-md",
                comingSoon && "opacity-70",
            )}
        >
            <div className="flex items-start justify-between">
                <div className="flex size-10 items-center justify-center rounded-lg bg-brand-secondary">
                    <Icon className="size-5 text-fg-brand-primary" />
                </div>
                {comingSoon && (
                    <Badge color="gray" size="sm" type="pill-color">
                        Coming soon
                    </Badge>
                )}
            </div>
            <div className="flex flex-col gap-1">
                <h3 className="text-md font-semibold text-primary">{title}</h3>
                <p className="text-sm text-tertiary">{description}</p>
            </div>
        </div>
    );

    if (onClick && !comingSoon) {
        return (
            <button onClick={onClick} className="w-full text-left">
                {content}
            </button>
        );
    }

    if (href && !comingSoon) {
        return <Link href={href}>{content}</Link>;
    }

    return content;
};

export default function AIHomePage() {
    const [inputValue, setInputValue] = useState("");
    const [attachedFile, setAttachedFile] = useState<File | null>(null);
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const userName = "Linh";

    const OPPORTUNITY_PROMPT = "Create an opportunity from this document.";

    const triggerOpportunityCreation = () => {
        setInputValue(OPPORTUNITY_PROMPT);
        fileInputRef.current?.click();
        setTimeout(() => inputRef.current?.focus(), 0);
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAttachedFile(file);
            setInputValue(OPPORTUNITY_PROMPT);
            setTimeout(() => inputRef.current?.focus(), 0);
        }
        e.target.value = "";
    };

    const handleSearch = () => {
        if (attachedFile) {
            router.push("/ai/opportunity-creation");
        } else if (inputValue.trim()) {
            router.push(`/ai/search?q=${encodeURIComponent(inputValue.trim())}`);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSearch();
        }
    };

    const isSubmitEnabled = inputValue.trim().length > 0 || attachedFile !== null;

    return (
        <div className="flex min-h-dvh flex-col bg-primary">
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 py-12 md:px-8">
                <div className="flex w-full max-w-2xl flex-col items-center">
                    {/* Logo and Greeting */}
                    <div className="mb-8 flex flex-col items-center gap-4">
                        <InpartLogo className="size-16" />
                        <h1 className="text-center text-display-sm font-semibold text-primary md:text-display-md">
                            Hello {userName}, what are you looking for today?
                        </h1>
                    </div>

                    {/* Input Area */}
                    <div className="mb-8 w-full">
                        {/* Attached file chip */}
                        {attachedFile && (
                            <div className="mb-2 flex items-center">
                                <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 ring-1 ring-secondary ring-inset">
                                    <FileIcon
                                        type={(attachedFile.name.split(".").pop()?.toLowerCase() as any) || "pdf"}
                                        theme="light"
                                        className="size-6 shrink-0"
                                    />
                                    <span className="text-sm font-medium text-secondary">{attachedFile.name}</span>
                                    <button
                                        onClick={() => setAttachedFile(null)}
                                        className="flex size-5 items-center justify-center rounded text-fg-quaternary transition hover:text-fg-tertiary"
                                    >
                                        <X className="size-4" />
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="relative flex w-full items-center gap-2 rounded-xl bg-primary px-4 py-3 shadow-xs ring-1 ring-secondary transition duration-100 ease-linear ring-inset focus-within:ring-2 focus-within:ring-brand">
                            <input
                                ref={inputRef}
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Ask questions or make a request"
                                className="min-w-0 flex-1 bg-transparent text-md text-primary outline-none placeholder:text-placeholder"
                            />
                            <div className="flex items-center gap-1">
                                <Button
                                    color="tertiary"
                                    size="sm"
                                    iconLeading={Paperclip}
                                    className="text-fg-quaternary"
                                    onClick={triggerOpportunityCreation}
                                >
                                    Attach files
                                </Button>
                                <Button
                                    color="primary"
                                    size="sm"
                                    iconLeading={ArrowRight}
                                    isDisabled={!isSubmitEnabled}
                                    onClick={handleSearch}
                                />
                            </div>
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.pptx,.docx"
                            className="hidden"
                            onChange={handleFileSelect}
                        />
                    </div>

                    {/* Feature Cards */}
                    <div className="grid w-full gap-4 md:grid-cols-3">
                        <FeatureCard
                            icon={SearchLg}
                            title="Intelligent search"
                            description="Ask questions in plain language and instantly find the most relevant information across the platform"
                            href="/ai/search"
                        />
                        <FeatureCard
                            icon={Stars01}
                            title="Opportunity creation"
                            description="Upload non-confidential documents and instantly create opportunities from extracted information"
                            onClick={triggerOpportunityCreation}
                        />
                        <FeatureCard
                            icon={File06}
                            title="Obligation extraction"
                            description="Upload contract documents and instantly extract all contractual obligations and action items"
                            comingSoon
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
