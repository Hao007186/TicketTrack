import { Link, useNavigate, useSearchParams } from "react-router";

import { useAirports, useBaseline, useWatches, type Watch } from "../api/queries";
import { FareCard } from "../components/FareCard";
import { PageBody, PageHeader } from "../components/PageHeader";
import { QueryError } from "../components/QueryError";
import { StatusBadge } from "../components/StatusBadge";
import { buttonPrimary, focusDark, tabClassOnDark } from "../components/ui";
import { useAuth } from "../auth/context";
import { airportName, routeLabel } from "../lib/airports";
import { formatPrice } from "../lib/format";

// 和後端的名額計算相同：暫停的不佔名額
export const MAX_WATCHES = 3;
const SLOT_STATUSES = new Set<Watch["status"]>(["active", "queued"]);

/** 2026-03-14 → 3 月 14 日 */
function monthDay(isoDate: string): string {
  const [, m, d] = isoDate.split("-");
  return `${Number(m)} 月 ${Number(d)} 日`;
}

function WatchCard({ watch }: { watch: Watch }) {
  const { data: airports } = useAirports();
  const { data: baseline } = useBaseline(watch.public_id);
  const latest = baseline?.latest_price ?? null;
  const roundTrip = watch.trip_type === "round_trip";
  const meta = watch.return_date
    ? [
        { term: "去程", value: monthDay(watch.depart_date) },
        { term: "回程", value: monthDay(watch.return_date) },
      ]
    : [{ term: "出發", value: monthDay(watch.depart_date) }];
  meta.push({ term: "目標價", value: formatPrice(watch.target_price) });

  return (
    <Link to={`/watches/${watch.public_id}`} className="block rounded-[2px]">
      <FareCard
        label={routeLabel(watch, airports)}
        tripType={roundTrip ? "來回" : "單程"}
        status={<StatusBadge status={watch.status} />}
        origin={{ code: watch.origin, name: airportName(watch.origin, airports) }}
        destination={{ code: watch.destination, name: airportName(watch.destination, airports) }}
        meta={meta}
        priceLabel="目前最低價"
        price={latest}
        targetPrice={watch.target_price}
      />
    </Link>
  );
}

export function WatchListPage() {
  const navigate = useNavigate();
  const { isDemo } = useAuth();
  const [params, setParams] = useSearchParams();
  const history = params.get("tab") === "history";
  const { data: watches, error, refetch, isPending } = useWatches();

  const used = watches?.filter((w) => SLOT_STATUSES.has(w.status)).length ?? 0;
  const full = used >= MAX_WATCHES;
  const shown = watches?.filter((w) => (w.status === "expired") === history) ?? [];

  return (
    <>
      <PageHeader
        title="我的追蹤"
        subtitle={`已用 ${used}／${MAX_WATCHES} 個名額`}
        actions={
          <>
            {/* 示範帳號可以打開表單看欄位（送出按鈕才不能按），所以這裡不用 WriteButton，也不受名額限制 */}
            {full && !isDemo && <span className="text-sm text-on-night-muted">名額已滿</span>}
            <button
              type="button"
              className={`${buttonPrimary} ${focusDark}`}
              disabled={isPending || (full && !isDemo)}
              onClick={() => navigate("/watches/new")}
            >
              新增追蹤
            </button>
          </>
        }
      >
        <div role="tablist" className="flex gap-8">
          <button
            type="button"
            role="tab"
            aria-selected={!history}
            className={tabClassOnDark(!history)}
            onClick={() => setParams({})}
          >
            進行中
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={history}
            className={tabClassOnDark(history)}
            onClick={() => setParams({ tab: "history" })}
          >
            歷史紀錄
          </button>
        </div>
      </PageHeader>

      <PageBody>
        {error ? (
          <QueryError error={error} onRetry={() => void refetch()} />
        ) : isPending ? (
          <p className="text-muted">載入中…</p>
        ) : shown.length === 0 ? (
          <p className="py-16 text-center tracking-[0.06em] text-muted">
            {history ? "還沒有已過期的追蹤" : "還沒有追蹤，新增一個開始盯價格"}
          </p>
        ) : (
          <div className="grid gap-6">
            {shown.map((w) => (
              <WatchCard key={w.public_id} watch={w} />
            ))}
          </div>
        )}
      </PageBody>
    </>
  );
}
