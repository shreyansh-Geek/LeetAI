"use client";

interface ToggleRowProps {
  label: string;
  value: boolean | null;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}

export default function ToggleRow({
  label,
  value,
  disabled,
  onChange,
}: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2A2925] bg-[#111110] px-3.5 py-2.5">
      <span className="text-xs font-medium text-[#D6D1C7]">{label}</span>

      <div className="flex gap-1.5 shrink-0">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(true)}
          className={`rounded-lg px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide transition border
            ${
              value === true
                ? "bg-[#24CFA6] border-[#24CFA6] text-[#111110]"
                : "bg-[#1A1A17] text-[#9E9A90] border-[#2A2925] hover:border-[#4A473F] hover:text-[#F3EFE6]"
            }
            disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          Yes
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(false)}
          className={`rounded-lg px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide transition border
            ${
              value === false
                ? "bg-[#E8C547] border-[#E8C547] text-[#111110]"
                : "bg-[#1A1A17] text-[#9E9A90] border-[#2A2925] hover:border-[#4A473F] hover:text-[#F3EFE6]"
            }
            disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          No
        </button>
      </div>
    </div>
  );
}
