import React from "react";

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "h-5 w-5" }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5 19L19 5M7 5L12 10M14 12L19 17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
      <rect x="4" y="4" width="3" height="3" fill="currentColor" />
    </svg>
  );
}
