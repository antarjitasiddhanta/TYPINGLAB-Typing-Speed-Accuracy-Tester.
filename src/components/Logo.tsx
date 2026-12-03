import React from 'react';

interface LogoProps {
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ compact = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="4"
          width="28"
          height="24"
          rx="6"
          className="fill-[#111827] dark:fill-indigo-600"
        />
        <rect
          x="5"
          y="7"
          width="22"
          height="16"
          rx="3.5"
          className="fill-[#1E293B] dark:fill-indigo-500"
        />
        <path
          d="M11 12.5H21M16 12.5V19"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <rect x="9" y="24.5" width="14" height="2" rx="1" fill="#06B6D4" />
      </svg>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-[#111827] dark:text-slate-100">
          TYPINGLAB
        </span>
      )}
    </span>
  );
};
