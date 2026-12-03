import { useId } from "react";
import { Info } from "lucide-react";
import { cn } from "@ds/cn";

/**
 * Required wherever the site mentions Making Tax Digital (HMRC requirement).
 * The copy lives here only; the e2e smoke test checks every page renders it.
 */
export function RecognitionNotice({ className }: { className?: string }) {
  const titleId = useId();
  return (
    <aside
      role="note"
      aria-labelledby={titleId}
      data-testid="recognition-notice"
      className={cn(
        "flex gap-3 rounded-xl p-4 text-left text-[14px] leading-relaxed",
        "bg-[var(--color-info-50)] ring-1 ring-[var(--color-info-200)]",
        className
      )}
    >
      <Info className="mt-0.5 h-5 w-5 flex-shrink-0 text-[var(--color-info-700)]" aria-hidden />
      <div>
        <p id={titleId} className="font-semibold text-[var(--color-info-900)]">
          Ledgeraa is not HMRC recognised yet
        </p>
        <p className="mt-1 text-[var(--color-info-900)]">
          Making Tax Digital is a feature that's coming soon. Until HMRC
          recognises Ledgeraa, the app can't send anything to HMRC. You can
          still use Ledgeraa for all your bookkeeping needs. We'll notify you as
          soon as we enable MTD.
        </p>
      </div>
    </aside>
  );
}
