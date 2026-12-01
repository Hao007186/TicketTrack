import { STATUS_LABELS, type WatchStatus } from "../lib/format";

// 小圓點的顏色；文字一律用 night，不只靠顏色區分狀態
const DOTS: Record<WatchStatus, string> = {
  active: "bg-ok",
  queued: "bg-gold",
  paused: "bg-muted",
  expired: "border border-muted",
};

export function StatusBadge({ status }: { status: WatchStatus }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs tracking-[0.1em] whitespace-nowrap text-night">
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${DOTS[status]}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}
