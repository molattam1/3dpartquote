"use client";

interface SidebarToggleProps {
    expanded: boolean;
    onToggle: () => void;
    label?: string;
}

/**
 * Integrated sidebar toggle. Hamburger lines morph to an X when expanded.
 * Aligns with nav-row icons so it reads as part of the sidebar, not a chip.
 */
export function SidebarToggle({
    expanded,
    onToggle,
    label,
}: SidebarToggleProps) {
    return (
        <button
            onClick={onToggle}
            aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
            aria-expanded={expanded}
            className={[
                "relative flex items-center gap-3 w-full cursor-pointer",
                "text-[#9A9A9A] hover:text-[#F4F4F4]",
                "transition-colors duration-200 group",
                expanded ? "px-3 py-3" : "justify-center py-3",
            ].join(" ")}
        >
            {/* Icon bay — sized to match nav icons (17×17) but lines are tighter */}
            <span className="relative flex-shrink-0 w-[18px] h-[14px]">
                {/* Top line */}
                <span
                    className={[
                        "absolute start-0 end-0 h-[1.5px] rounded-full",
                        "bg-current",
                        "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center",
                        expanded
                            ? "top-1/2 -translate-y-1/2 rotate-45"
                            : "top-0",
                    ].join(" ")}
                />
                {/* Middle line */}
                <span
                    className={[
                        "absolute start-0 end-0 top-1/2 -translate-y-1/2 h-[1.5px] rounded-full",
                        "bg-current",
                        "transition-all duration-200",
                        expanded
                            ? "opacity-0 scale-x-0"
                            : "opacity-100 scale-x-100",
                    ].join(" ")}
                />
                {/* Bottom line */}
                <span
                    className={[
                        "absolute start-0 end-0 h-[1.5px] rounded-full",
                        "bg-current",
                        "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center",
                        expanded
                            ? "top-1/2 -translate-y-1/2 -rotate-45"
                            : "bottom-0",
                    ].join(" ")}
                />
            </span>

            {/* Eyebrow — fades in alongside the icon when expanded */}
            <span
                className={[
                    "flex items-center gap-2.5 transition-opacity duration-200",
                    expanded
                        ? "opacity-100"
                        : "opacity-0 pointer-events-none w-0 overflow-hidden",
                ].join(" ")}
            >
                <span className="relative flex h-1 w-1">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 opacity-75" />
                    <span className="relative inline-flex h-1 w-1 rounded-full bg-white" />
                </span>
                {label && <span className="eyebrow">{label}</span>}
            </span>
        </button>
    );
}
