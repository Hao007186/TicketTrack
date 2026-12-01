import { Link } from "react-router";

import { useMarkRead, type Notification } from "../api/queries";
import { formatDateTime } from "../lib/format";
import { WriteButton } from "./WriteButton";

export function NotificationItem({
  notification: n,
  showMarkRead = false,
}: {
  notification: Notification;
  showMarkRead?: boolean;
}) {
  const markRead = useMarkRead();
  return (
    <li className="flex gap-3 py-4">
      <span
        aria-hidden
        className={`mt-0.5 w-0.5 shrink-0 self-stretch ${n.is_read ? "bg-transparent" : "bg-gold"}`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          {n.link ? (
            <Link to={n.link} className="font-medium underline-offset-4 hover:underline">
              {n.title}
            </Link>
          ) : (
            <span className="font-medium">{n.title}</span>
          )}
          <time className="text-xs text-muted" dateTime={n.created_at}>
            {formatDateTime(n.created_at)}
          </time>
        </div>
        <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-muted">{n.body}</p>
        <div className="mt-2 flex gap-4 text-sm">
          {n.booking_url && (
            <a
              href={n.booking_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-hit underline underline-offset-4"
            >
              去訂票
            </a>
          )}
          {showMarkRead && !n.is_read && (
            <WriteButton
              className="text-muted hover:text-night disabled:cursor-not-allowed disabled:text-rule"
              disabled={markRead.isPending}
              onClick={() => markRead.mutate(n.id)}
            >
              標為已讀
            </WriteButton>
          )}
        </div>
      </div>
    </li>
  );
}
