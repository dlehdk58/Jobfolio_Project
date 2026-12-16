"use client";

import Link from "next/link";
import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "ghost" | "text" | "danger";
type Size = "lg" | "md" | "sm";

const variantCls: Record<Variant, string> = {
  primary: "bg-primary text-white state-layer state-layer-strong",
  outline: "bg-white text-heading shadow-line state-layer",
  ghost: "bg-transparent text-heading state-layer",
  text: "bg-transparent text-primary state-layer",
  danger: "bg-white text-danger shadow-line state-layer",
};
const sizeCls: Record<Size, string> = {
  lg: "h-12 px-7 rounded-card text-[16px] font-semibold",
  md: "h-10 px-4 rounded-control text-[15px] font-semibold",
  sm: "h-8 px-3.5 rounded-control text-[14px] font-medium",
};

type BtnProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
} & ({ href: string } & Omit<React.ComponentProps<typeof Link>, "href" | "className">
  | ({ href?: undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>));

export function Button({ variant = "outline", size = "md", className, children, icon, ...rest }: BtnProps) {
  const cls = cn(
    "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40",
    variantCls[variant],
    sizeCls[size],
    className,
  );
  if ("href" in rest && rest.href !== undefined) {
    const { href, ...linkRest } = rest;
    return (
      <Link href={href} className={cls} {...linkRest}>
        {icon}
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
      {icon}
      {children}
    </button>
  );
}

/** filter-button: 36px, 8px radius, 15px/500 */
export function FilterButton({
  active,
  children,
  className,
  ...rest
}: { active?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "state-layer inline-flex h-9 shrink-0 items-center gap-1 rounded-control px-[11px] text-[15px] font-medium transition-[background-color,color,box-shadow] duration-300",
        active ? "bg-primary-soft text-primary shadow-line-primary" : "bg-white text-heading shadow-line",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/** 카드 내부 소형 라벨 */
export function Label({ children, tone = "gray", className }: { children: React.ReactNode; tone?: "gray" | "blue" | "red" | "green"; className?: string }) {
  const tones = {
    gray: "bg-subtle text-secondary",
    blue: "bg-primary-soft text-primary",
    red: "bg-[#fff0f0] text-danger",
    green: "bg-[#eaf8f0] text-[#1f8a5b]",
  };
  return (
    <span className={cn("inline-flex h-6 items-center rounded-[6px] px-2 text-[12px] font-medium tracking-[0.3px]", tones[tone], className)}>
      {children}
    </span>
  );
}

export function Field({ label, hint, children, required }: { label: string; hint?: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-semibold text-heading">
        {label}
        {required && <span className="ml-0.5 text-primary">*</span>}
      </span>
      {children}
      {hint && <span className="t-caption">{hint}</span>}
    </label>
  );
}

const inputBase =
  "w-full rounded-control bg-white px-3.5 text-[15px] text-heading shadow-line outline-none transition-shadow placeholder:text-[#b4b5b8] focus:shadow-line-primary";

export function Input({ className, ...rest }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputBase, "h-11", className)} {...rest} />;
}

export function Textarea({ className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputBase, "min-h-24 py-3 leading-[1.6]", className)} {...rest} />;
}

export function Select({ className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(inputBase, "h-11 cursor-pointer appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23858688%22 stroke-width=%222.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:12px] bg-[right_14px_center] bg-no-repeat pr-9", className)} {...rest}>
      {children}
    </select>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  width = 560,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  width?: number;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(23,23,25,0.4)] p-10" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[85vh] flex-col overflow-hidden rounded-menu bg-white shadow-menu"
        style={{ width }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-hairline px-6">
          <h2 className="t-support">{title}</h2>
          <button type="button" aria-label="닫기" onClick={onClose} className="state-layer -mr-2 rounded-full p-2 text-secondary">
            <X size={20} />
          </button>
        </div>
        <div className="scrollbar-thin overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex shrink-0 justify-end gap-2 border-t border-hairline px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action, icon }: { title: string; description?: string; action?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card bg-subtle px-6 py-14 text-center">
      {icon && <div className="mb-3 text-[#b4b5b8]">{icon}</div>}
      <p className="t-support">{title}</p>
      {description && <p className="mt-1.5 max-w-md text-[14px] text-secondary">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SectionHeader({ title, count, action }: { title: string; count?: number; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between">
      <h2 className="t-heading">
        {title}
        {count !== undefined && <span className="ml-1.5 text-primary">{count}</span>}
      </h2>
      {action}
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between pb-7 pt-10">
      <div>
        <h1 className="t-page">{title}</h1>
        {description && <p className="mt-1.5 text-[15px] text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "warn" | "error"; children: React.ReactNode }) {
  const tones = {
    info: "bg-primary-soft text-[#1f4fa8]",
    warn: "bg-[#fff7e8] text-[#8a5a00]",
    error: "bg-[#fff0f0] text-[#c22]",
  };
  return <div className={cn("rounded-control px-4 py-3 text-[14px] leading-[1.6]", tones[tone])}>{children}</div>;
}

export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <span
      className="inline-block animate-spin rounded-full border-2 border-current border-r-transparent"
      style={{ width: size, height: size }}
      aria-hidden
    />
  );
}

export function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cn("rounded-card bg-white p-6 shadow-line", className)}>{children}</section>;
}
