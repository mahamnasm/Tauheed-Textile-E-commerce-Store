import React from "react";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  dark?: boolean;
  className?: string;
}

/**
 * Centered editorial section heading with flanking horizontal rules
 * and an italic serif subtitle.
 */
export default function SectionHeading({
  title,
  subtitle,
  dark = false,
  className = "",
}: SectionHeadingProps) {
  const lineColor = dark ? "bg-[#C4A882]" : "bg-[#171717]";
  const titleColor = dark ? "text-white" : "text-[#171717]";
  const subtitleColor = dark ? "text-[#D4CFC9]" : "text-[#6B6259]";

  return (
    <div className={`text-center ${className}`}>
      <div className="flex items-center justify-center gap-3 sm:gap-5">
        <span className={`h-[1.5px] w-8 sm:w-12 shrink-0 ${lineColor}`} aria-hidden="true" />
        <h2
          className={`text-base sm:text-xl font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em] ${titleColor}`}
        >
          {title}
        </h2>
        <span className={`h-[1.5px] w-8 sm:w-12 shrink-0 ${lineColor}`} aria-hidden="true" />
      </div>
      {subtitle && (
        <p
          className={`font-serif italic text-sm sm:text-base mt-1.5 max-w-2xl mx-auto ${subtitleColor}`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
