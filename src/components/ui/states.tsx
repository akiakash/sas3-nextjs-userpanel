import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadError({ what, message, onRetry }: { what: string; message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="panel flex flex-wrap items-center gap-x-4 gap-y-2 border-red/30 bg-red-tint px-4 py-3">
      <AlertCircle size={18} className="shrink-0 text-red" aria-hidden />
      <p className="min-w-0 flex-1"><strong className="font-semibold">{what} did not load.</strong> {message}</p>
      <button type="button" className="btn btn-line btn-sm" onClick={onRetry}>Try again</button>
    </div>
  );
}

export function EmptyState({ title, text, children, className }: {
  title: string;
  text: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("panel grid justify-items-center gap-2 px-6 py-14 text-center", className)}>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="max-w-[46ch] text-steel">{text}</p>
      {children ? <div className="mt-3 flex flex-wrap justify-center gap-3">{children}</div> : null}
    </div>
  );
}

export function LoadingBlocks({ count, className, wrapper }: { count: number; className: string; wrapper: string }) {
  return (
    <div className={wrapper} role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, index) => <div key={index} className={cn("skeleton", className)} />)}
    </div>
  );
}
