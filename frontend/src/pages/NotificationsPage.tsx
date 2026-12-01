import { useMarkAllRead, useNotificationPages, useUnreadCount } from "../api/queries";
import { NotificationItem } from "../components/NotificationItem";
import { QueryError } from "../components/QueryError";
import { PageBody, PageHeader } from "../components/PageHeader";
import { buttonOnDark, buttonSecondary, card } from "../components/ui";
import { WriteButton } from "../components/WriteButton";

export function NotificationsPage() {
  const pages = useNotificationPages();
  const { data: unread = 0 } = useUnreadCount();
  const markAll = useMarkAllRead();
  const items = pages.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <>
      <PageHeader
        title="通知"
        actions={
          <WriteButton
            className={buttonOnDark}
            disabled={unread === 0 || markAll.isPending}
            onClick={() => markAll.mutate()}
          >
            全部標為已讀
          </WriteButton>
        }
      />
      <PageBody width="narrow">
        <div className={`${card} py-2`}>
          {pages.error ? (
            <QueryError error={pages.error} onRetry={() => void pages.refetch()} />
          ) : pages.isPending ? (
            <p className="py-4 text-muted">載入中…</p>
          ) : items.length === 0 ? (
            <p className="py-10 text-center tracking-[0.06em] text-muted">目前沒有通知</p>
          ) : (
            <ul className="divide-y divide-rule">
              {items.map((n) => (
                <NotificationItem key={n.id} notification={n} showMarkRead />
              ))}
            </ul>
          )}
          {pages.hasNextPage && (
            <div className="mt-4 text-center">
              <button
                type="button"
                className={buttonSecondary}
                disabled={pages.isFetchingNextPage}
                onClick={() => void pages.fetchNextPage()}
              >
                載入更多
              </button>
            </div>
          )}
        </div>
      </PageBody>
    </>
  );
}
