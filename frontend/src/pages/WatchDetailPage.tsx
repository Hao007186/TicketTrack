import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { ApiError } from "../api/errors";
import {
  useAirports,
  useBaseline,
  useCheckState,
  useDeleteWatch,
  usePrices,
  useSetPaused,
  useWatch,
  useWatchNotifications,
  type InstantCheck,
  type PriceRange,
  type Watch,
} from "../api/queries";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { NotificationItem } from "../components/NotificationItem";
import { PageMessage, WATCH_MISSING } from "../components/PageMessage";
import { PriceChart } from "../components/PriceChart";
import { QueryError } from "../components/QueryError";
import { StatusBadge } from "../components/StatusBadge";
import { PageBody, PageHeader } from "../components/PageHeader";
import {
  buttonDangerOnDark,
  buttonOnDark,
  buttonPrimary,
  card,
  cardFramed,
} from "../components/ui";
import { WriteButton } from "../components/WriteButton";
import { routeLabel } from "../lib/airports";
import { CABIN_LABELS, formatDate, formatDateTime, formatPrice, type Cabin } from "../lib/format";

const RANGES: { value: PriceRange; text: string }[] = [
  { value: "30d", text: "30 天" },
  { value: "90d", text: "90 天" },
  { value: "all", text: "全部" },
];

const STATUS_HINTS: Partial<Record<Watch["status"], string>> = {
  queued: "全站名額已滿，排隊中，暫不查價",
  paused: "已暫停，不會查價",
};

const CHECK_FAILED = "查價暫時失敗，明天 08:00 會再試";
const CHECK_HINTS: Partial<Record<InstantCheck["result"], string>> = {
  no_result: "這組條件目前查不到航班，明天 08:00 會再查",
  user_limit: "今天的立即查價次數已用完，明天 08:00 會自動查價",
  site_limit: "目前無法立即查價，之後的排程會自動查價",
  quota_exhausted: "目前無法立即查價，之後的排程會自動查價",
  failed: CHECK_FAILED,
};

const notice = "border-l-2 border-gold bg-surface px-4 py-3 text-sm text-night";
const sectionTitle = "font-display text-lg font-medium tracking-[0.1em]";

function checkHint(watch: Watch, check: ReturnType<typeof useCheckState>): string | undefined {
  if (!check) return undefined;
  if (check.status === "pending") return "查價中…";
  if (check.status === "error") return CHECK_FAILED;
  const result = check.data?.result;
  if (result === "not_eligible") {
    // 排隊中、已暫停的原因已經由 STATUS_HINTS 顯示
    return watch.status === "active" ? "出發前 2 天內不再查價" : undefined;
  }
  return result && CHECK_HINTS[result];
}

function Stat({
  title,
  value,
  note,
  hit = false,
}: {
  title: string;
  value: string;
  note?: string;
  hit?: boolean;
}) {
  return (
    <div className="px-1 py-4 sm:px-6 sm:py-1">
      <p className="text-xs tracking-[0.08em] text-muted">{title}</p>
      {/* 價格用西文襯線數字；「尚無價格」這類中文說明用一般內文字型，避免粗體襯線太重 */}
      {value.startsWith("NT$") || value === "—" ? (
        <p
          className={`mt-2 font-latin text-[26px] leading-tight font-semibold tabular-nums lining-nums ${hit ? "text-hit" : ""}`}
        >
          {/* 不要在「NT$」和數字之間斷行 */}
          {value.replaceAll("NT$ ", "NT$ ")}
        </p>
      ) : (
        <p className="mt-3 text-sm tracking-[0.06em] text-muted">{value}</p>
      )}
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

function Header({ watch }: { watch: Watch }) {
  const navigate = useNavigate();
  const { data: airports } = useAirports();
  const setPaused = useSetPaused(watch.public_id);
  const remove = useDeleteWatch(watch.public_id);
  const [confirming, setConfirming] = useState(false);
  const expired = watch.status === "expired";
  const dates = watch.return_date
    ? `${formatDate(watch.depart_date)} – ${formatDate(watch.return_date)}`
    : formatDate(watch.depart_date);

  async function onDelete() {
    setConfirming(false);
    await remove.mutateAsync();
    navigate("/watches", { replace: true });
  }

  return (
    <PageHeader
      title={routeLabel(watch, airports)}
      subtitle={
        <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="rounded-full bg-surface px-3 py-1">
            <StatusBadge status={watch.status} />
          </span>
          <span>{dates}</span>
          <span>{watch.trip_type === "round_trip" ? "來回" : "單程"}</span>
          <span>{CABIN_LABELS[watch.cabin as Cabin] ?? watch.cabin}</span>
          <span>{watch.adults} 人</span>
        </span>
      }
      actions={
        <>
          {!expired && (
            <>
              <WriteButton
                className={buttonOnDark}
                onClick={() => navigate(`/watches/${watch.public_id}/edit`)}
              >
                編輯
              </WriteButton>
              <WriteButton
                className={buttonOnDark}
                disabled={setPaused.isPending}
                onClick={() => setPaused.mutate(watch.status !== "paused")}
              >
                {watch.status === "paused" ? "恢復" : "暫停"}
              </WriteButton>
            </>
          )}
          <WriteButton
            className={buttonDangerOnDark}
            disabled={remove.isPending}
            onClick={() => setConfirming(true)}
          >
            刪除
          </WriteButton>
          <ConfirmDialog
            open={confirming}
            title="刪除追蹤"
            message="刪除後就不會再查價，價格紀錄也會一起刪除；已收到的通知會保留。"
            confirmLabel="刪除"
            onConfirm={() => void onDelete().catch(() => undefined)}
            onCancel={() => setConfirming(false)}
          />
        </>
      }
    />
  );
}

function Detail({ watch }: { watch: Watch }) {
  const id = watch.public_id;
  // 已過期的追蹤價格停在過去，預設看全部才看得到
  const [range, setRange] = useState<PriceRange>(watch.status === "expired" ? "all" : "90d");
  const { data: baseline } = useBaseline(id);
  const prices = usePrices(id, range);
  const { data: notifications } = useWatchNotifications(id);
  const hint = STATUS_HINTS[watch.status];
  const check = checkHint(watch, useCheckState(id));

  const typical =
    baseline?.typical_low != null && baseline.typical_high != null
      ? `${formatPrice(baseline.typical_low)} – ${formatPrice(baseline.typical_high)}`
      : "—";
  // baseline 還沒載入前先顯示「—」，不要誤顯示成「累積中」
  const recordLow = !baseline
    ? "—"
    : !baseline.history_ready
      ? "歷史資料累積中"
      : baseline.record_low != null
        ? formatPrice(baseline.record_low)
        : "—";

  return (
    <>
      <Header watch={watch} />
      <PageBody>
        <div className="space-y-6">
          {hint && <p className={notice}>{hint}</p>}
          {check && <p className={notice}>{check}</p>}

          <div
            className={`${cardFramed} grid divide-y divide-rule px-6 py-5 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x`}
          >
            <Stat
              title="目前最低價"
              value={
                baseline?.latest_price != null ? formatPrice(baseline.latest_price) : "尚無價格"
              }
              hit={baseline?.latest_price != null && baseline.latest_price <= watch.target_price}
              note={
                baseline?.latest_observed_at
                  ? `${formatDateTime(baseline.latest_observed_at)} 查價`
                  : undefined
              }
            />
            <Stat title="目標價" value={formatPrice(watch.target_price)} />
            <Stat title="典型價格區間" value={typical} />
            <Stat title="歷史最低價" value={recordLow} />
          </div>

          <section className={card}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className={sectionTitle}>價格走勢</h2>
              <div className="flex gap-1" role="group" aria-label="期間">
                {RANGES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    aria-pressed={range === r.value}
                    className={`rounded-full px-3.5 py-1 text-sm tracking-[0.06em] ${
                      range === r.value ? "bg-night text-on-night" : "text-muted hover:text-night"
                    }`}
                    onClick={() => setRange(r.value)}
                  >
                    {r.text}
                  </button>
                ))}
              </div>
            </div>
            {prices.error ? (
              <QueryError error={prices.error} onRetry={() => void prices.refetch()} />
            ) : (
              <PriceChart
                points={prices.data ?? []}
                targetPrice={watch.target_price}
                typicalLow={baseline?.typical_low ?? null}
                typicalHigh={baseline?.typical_high ?? null}
              />
            )}
            {baseline?.latest_booking_url && (
              <a
                href={baseline.latest_booking_url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonPrimary} mt-4`}
              >
                去 Google Flights 訂票
              </a>
            )}
          </section>

          <section className={card}>
            <h2 className={sectionTitle}>最近通知</h2>
            {notifications && notifications.length > 0 ? (
              <ul className="divide-y divide-rule">
                {notifications.map((n) => (
                  <NotificationItem key={n.id} notification={n} />
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">還沒有通知</p>
            )}
          </section>
        </div>
      </PageBody>
    </>
  );
}

export function WatchDetailPage() {
  const { id = "" } = useParams();
  const { data: watch, error, refetch } = useWatch(id);
  if (error instanceof ApiError && error.status === 404)
    return <PageMessage message={WATCH_MISSING} />;
  if (error)
    return (
      <PageBody>
        <QueryError error={error} onRetry={() => void refetch()} />
      </PageBody>
    );
  if (!watch)
    return (
      <PageBody>
        <p className="text-muted">載入中…</p>
      </PageBody>
    );
  // key：切換到另一個追蹤時重設期間的預設值
  return <Detail key={watch.public_id} watch={watch} />;
}
