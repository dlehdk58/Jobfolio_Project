"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { FilterButton } from "./ui";

export function FilterMenu<T extends string>({
  label,
  options,
  value,
  onChange,
  counts,
}: {
  label: string;
  options: readonly T[];
  value: T[];
  onChange: (v: T[]) => void;
  counts?: Partial<Record<T, number>>;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = (o: T) => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);

  return (
    <div className="relative" ref={ref}>
      <FilterButton active={value.length > 0} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="listbox">
        {label}
        {value.length > 0 && <span className="font-semibold">{value.length}</span>}
        <ChevronDown size={16} className={cn("transition-transform", open && "rotate-180")} />
      </FilterButton>
      {open && (
        <div className="absolute left-0 top-11 z-30 flex w-60 flex-col gap-1 rounded-menu bg-white p-2 shadow-menu ring-1 ring-hairline" role="listbox" aria-multiselectable>
          {options.map((o) => {
            const on = value.includes(o);
            return (
              <button
                key={o}
                type="button"
                role="option"
                aria-selected={on}
                onClick={() => toggle(o)}
                className="state-layer flex h-10 items-center gap-2.5 rounded-control px-3 text-left text-[14px] text-heading"
              >
                <span className={cn("flex h-[18px] w-[18px] items-center justify-center rounded-[5px]", on ? "bg-primary text-white" : "shadow-line")}>
                  {on && <Check size={13} strokeWidth={3} />}
                </span>
                <span className="flex-1">{o}</span>
                {counts && <span className="t-caption">{counts[o] ?? 0}</span>}
              </button>
            );
          })}
          {value.length > 0 && (
            <button type="button" onClick={() => onChange([])} className="mt-1 h-9 rounded-control text-[13px] text-secondary hover:text-heading">
              선택 해제
            </button>
          )}
        </div>
      )}
    </div>
  );
}
