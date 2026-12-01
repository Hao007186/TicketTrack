import { useState, type FormEvent, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router";

import { ApiError, errorMessage } from "../api/errors";
import {
  useAirlines,
  useAirports,
  useCheckPriceReference,
  useCheckWatch,
  useCreateWatch,
  usePriceReference,
  useUpdateWatch,
  useWatch,
  type Airport,
  type PriceCheck,
  type Watch,
} from "../api/queries";
import { PageMessage, WATCH_MISSING } from "../components/PageMessage";
import { QueryError } from "../components/QueryError";
import { PageBody, PageHeader } from "../components/PageHeader";
import { buttonPrimary, buttonSecondary, card, errorBox, input, label } from "../components/ui";
import { useToast } from "../components/useToast";
import { WriteButton } from "../components/WriteButton";
import {
  CABIN_LABELS,
  formatMonthDay,
  formatPrice,
  todayInTaipei,
  type Cabin,
} from "../lib/format";
import {
  dateRange,
  emptyForm,
  fromWatch,
  referenceConditions,
  changesConditions,
  resetsAlertState,
  toCreateBody,
  toUpdateBody,
  validate,
  type FormErrors,
  type WatchFormValues,
} from "../lib/watchForm";

const QUEUED_HINT = "目前全站名額已滿，有空位時會自動開始查價";
const RESET_CONFIRM = "通知狀態會重置，之後的降價會重新判斷。確定要儲存嗎？";
const TARGET_CONFIRM =
  "通知狀態會重置。如果最近 24 小時內的最新價格已達新目標價，會立刻通知你；否則等下次查價再判斷。確定要儲存嗎？";
const CHECK_CONFIRM =
  "修改查價條件後會立即查價一次，最多消耗今天 3 次中的 1 次；次數用完時會等明天 08:00 查價。通知狀態也會重置，之後的降價會重新判斷。確定要儲存嗎？";

const COUNTRY_NAMES: Record<string, string> = {
  JP: "日本",
  KR: "韓國",
  HK: "香港",
  MO: "澳門",
  CN: "中國",
  TH: "泰國",
  SG: "新加坡",
  MY: "馬來西亞",
  PH: "菲律賓",
  VN: "越南",
  ID: "印尼",
  KH: "柬埔寨",
  MM: "緬甸",
  GU: "關島",
  US: "美國",
  CA: "加拿大",
  GB: "英國",
  FR: "法國",
  DE: "德國",
  NL: "荷蘭",
  AT: "奧地利",
  TR: "土耳其",
  AE: "阿聯",
  AU: "澳洲",
  NZ: "紐西蘭",
};

function groupByCountry(airports: Airport[]): [string, Airport[]][] {
  const groups = new Map<string, Airport[]>();
  for (const a of airports) groups.set(a.country, [...(groups.get(a.country) ?? []), a]);
  return [...groups.entries()];
}

function Field({
  id,
  text,
  error,
  children,
}: {
  id: string;
  text: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      {children}
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
    </div>
  );
}

/** 目標價下方的參考價；條件不完整、載入中或查詢失敗時不顯示 */
function PriceReferenceHint({ values, editing }: { values: WatchFormValues; editing: boolean }) {
  const { data } = usePriceReference(referenceConditions(values));
  if (!data) return null;
  const { typical_low: low, typical_high: high, updated_at } = data;
  const text =
    low !== null && high !== null
      ? `同條件的典型價格：${formatPrice(low)}～${formatPrice(high)}` +
        (updated_at ? `（${formatMonthDay(updated_at)} 更新）` : "")
      : `這個行程還沒有價格資料，${editing ? "儲存" : "建立"}後第一次查價就會顯示，之後可以再調整目標價`;
  return <p className="mt-1.5 text-xs text-muted">{text}</p>;
}

const CHECK_FAILED_TEXT = "查價暫時失敗，可以再試一次";
const CHECK_RESULT_TEXTS: Partial<Record<PriceCheck["result"], string>> = {
  user_limit: "今天的查價次數已用完，可以直接填目標價建立追蹤",
  site_limit: "目前無法查價，可以直接填目標價建立追蹤",
  quota_exhausted: "目前無法查價，可以直接填目標價建立追蹤",
  failed: CHECK_FAILED_TEXT,
};

function priceSummary({ lowest_price: lowest, typical_low: low, typical_high: high }: PriceCheck) {
  const typical =
    low !== null && high !== null ? `典型價格 ${formatPrice(low)}～${formatPrice(high)}` : null;
  if (lowest !== null) {
    const current = `目前最低 ${formatPrice(lowest)}`;
    return typical ? `${current}｜${typical}` : current;
  }
  return typical ? `目前查不到航班｜${typical}` : "這組條件目前查不到航班";
}

/** 目標價下方：按鈕查目前價格（會花次數），有結果前先顯示資料庫已有的參考價。 */
function TargetPriceHelp({
  values,
  editing,
  onPick,
}: {
  values: WatchFormValues;
  editing: boolean;
  onPick: (price: number) => void;
}) {
  const check = useCheckPriceReference();
  const cond = referenceConditions(values);
  const conditionKey = JSON.stringify(cond);
  // 結果連同當時的條件一起存：條件一改就不再顯示，查價中改條件時也不會把舊價格當成新的
  const [outcome, setOutcome] = useState<{
    key: string;
    data?: PriceCheck;
    message?: string;
  } | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const current = outcome?.key === conditionKey ? outcome : null;
  const data = current?.data;
  const message = current?.message ?? (data && CHECK_RESULT_TEXTS[data.result]);
  const hasPrices = data !== undefined && !message;

  function onCheck() {
    if (!cond) return;
    check.mutate(cond, {
      onSuccess: (result) => {
        setOutcome({ key: conditionKey, data: result });
        if (result.result === "user_limit") setLimitReached(true);
      },
      onError: (err) =>
        setOutcome({
          key: conditionKey,
          message: err instanceof ApiError && err.status === 422 ? err.message : CHECK_FAILED_TEXT,
        }),
    });
  }

  return (
    <div className="mt-2 space-y-1">
      <WriteButton
        className={`${buttonSecondary} w-full px-4! tracking-[0.04em]!`}
        disabled={!cond || check.isPending || limitReached}
        onClick={onCheck}
      >
        {check.isPending ? "查價中…" : "查目前價格（消耗 1 次）"}
      </WriteButton>
      {message && <p className="text-xs text-muted">{message}</p>}
      {hasPrices && (
        <p className="border-l-2 border-gold bg-surface px-3 py-2 text-xs text-night">
          {priceSummary(data)}
        </p>
      )}
      {hasPrices && data.typical_low !== null && data.typical_high !== null && (
        <button
          type="button"
          className="text-xs text-hit underline underline-offset-4"
          onClick={() => onPick(data.typical_low!)}
        >
          典型低價 {formatPrice(data.typical_low)}
        </button>
      )}
      {!hasPrices && <PriceReferenceHint values={values} editing={editing} />}
    </div>
  );
}

function WatchForm({ original }: { original?: Watch }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { data: airports = [] } = useAirports();
  const { data: airlines = [] } = useAirlines();
  const create = useCreateWatch();
  const update = useUpdateWatch(original?.public_id ?? "");
  const checkWatch = useCheckWatch();
  const [values, setValues] = useState<WatchFormValues>(() =>
    original ? fromWatch(original) : emptyForm(),
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const today = todayInTaipei();
  const { earliest, latest } = dateRange(today);
  // 快出發的追蹤原本的出發日可能早於 earliest，保留它才不會被日期欄位標成不合法
  const minDepart = original && original.depart_date < earliest ? original.depart_date : earliest;
  const origins = airports.filter((a) => a.is_origin);
  const destinations = groupByCountry(airports.filter((a) => !a.is_origin));
  const busy = create.isPending || update.isPending;

  function set<K extends keyof WatchFormValues>(key: K, value: WatchFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function toggleAirline(code: string) {
    set(
      "airlines",
      values.airlines.includes(code)
        ? values.airlines.filter((c) => c !== code)
        : [...values.airlines, code],
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(values, today, original);
    setErrors(found);
    setSubmitError(null);
    if (Object.keys(found).length > 0) return;

    try {
      let saved: Watch;
      let shouldCheck = true;
      if (original) {
        const body = toUpdateBody(values, original);
        if (Object.keys(body).length === 0) {
          navigate(`/watches/${original.public_id}`);
          return;
        }
        shouldCheck = changesConditions(body);
        const warning =
          shouldCheck && original.status !== "paused"
            ? CHECK_CONFIRM
            : !resetsAlertState(body)
              ? null
              : original.status === "active"
                ? TARGET_CONFIRM
                : RESET_CONFIRM;
        if (warning && !window.confirm(warning)) return;
        saved = await update.mutateAsync(body);
      } else {
        saved = await create.mutateAsync(toCreateBody(values));
      }
      if (saved.status === "queued") toast.show(QUEUED_HINT);
      // 不等結果：跳到詳情頁後由那裡顯示查價進度
      if (shouldCheck && saved.status === "active") checkWatch.mutate(saved.public_id);
      navigate(`/watches/${saved.public_id}`);
    } catch (err) {
      setSubmitError(errorMessage(err));
    }
  }

  return (
    <form onSubmit={onSubmit} className={`${card} space-y-5`} noValidate>
      {submitError && <p className={errorBox}>{submitError}</p>}

      <div className="grid gap-5 md:grid-cols-2">
        <Field id="origin" text="出發地" error={errors.origin}>
          <select
            id="origin"
            className={input}
            value={values.origin}
            onChange={(e) => set("origin", e.target.value)}
          >
            {origins.map((a) => (
              <option key={a.iata} value={a.iata}>
                {a.name_zh} {a.iata}
              </option>
            ))}
          </select>
        </Field>
        <Field id="destination" text="目的地" error={errors.destination}>
          <select
            id="destination"
            className={input}
            value={values.destination}
            onChange={(e) => set("destination", e.target.value)}
          >
            <option value="">請選擇</option>
            {destinations.map(([country, list]) => (
              <optgroup key={country} label={COUNTRY_NAMES[country] ?? country}>
                {list.map((a) => (
                  <option key={a.iata} value={a.iata}>
                    {a.name_zh} {a.iata}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
      </div>

      <fieldset>
        <legend className={label}>行程</legend>
        <div className="flex gap-6">
          {(["round_trip", "one_way"] as const).map((t) => (
            <label key={t} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="tripType"
                checked={values.tripType === t}
                onChange={() => set("tripType", t)}
              />
              {t === "round_trip" ? "來回" : "單程"}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 md:grid-cols-2">
        <Field id="depart-date" text="出發日" error={errors.departDate}>
          <input
            id="depart-date"
            type="date"
            className={input}
            min={minDepart}
            max={latest}
            value={values.departDate}
            onChange={(e) => set("departDate", e.target.value)}
          />
        </Field>
        {values.tripType === "round_trip" && (
          <Field id="return-date" text="回程日" error={errors.returnDate}>
            <input
              id="return-date"
              type="date"
              className={input}
              min={values.departDate || minDepart}
              max={latest}
              value={values.returnDate}
              onChange={(e) => set("returnDate", e.target.value)}
            />
          </Field>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Field id="cabin" text="艙等">
          <select
            id="cabin"
            className={input}
            value={values.cabin}
            onChange={(e) => set("cabin", e.target.value as Cabin)}
          >
            {Object.entries(CABIN_LABELS).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </Field>
        <Field id="adults" text="人數">
          <select
            id="adults"
            className={input}
            value={values.adults}
            onChange={(e) => set("adults", Number(e.target.value))}
          >
            {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} 人
              </option>
            ))}
          </select>
        </Field>
        <Field id="target-price" text="目標價（TWD）" error={errors.targetPrice}>
          <input
            id="target-price"
            inputMode="numeric"
            className={input}
            value={values.targetPrice}
            onChange={(e) => set("targetPrice", e.target.value)}
          />
          <TargetPriceHelp
            values={values}
            editing={original !== undefined}
            onPick={(price) => set("targetPrice", String(price))}
          />
        </Field>
      </div>

      <fieldset>
        <legend className={label}>航空公司</legend>
        <p className="mb-2 text-xs text-muted">不勾就是全部航空公司</p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-3">
          {airlines.map((a) => (
            <label key={a.iata} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={values.airlines.includes(a.iata)}
                onChange={() => toggleAirline(a.iata)}
              />
              {a.name_zh}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex justify-end gap-3">
        <button type="button" className={buttonSecondary} onClick={() => navigate(-1)}>
          取消
        </button>
        <WriteButton type="submit" className={buttonPrimary} disabled={busy}>
          {original ? "儲存" : "建立追蹤"}
        </WriteButton>
      </div>
    </form>
  );
}

function EditWatch() {
  const { id = "" } = useParams();
  const { data: watch, error, refetch } = useWatch(id);
  if (error instanceof ApiError && error.status === 404)
    return <PageMessage message={WATCH_MISSING} />;
  if (error) return <QueryError error={error} onRetry={() => void refetch()} />;
  if (!watch) return <p className="text-muted">載入中…</p>;
  if (watch.status === "expired") {
    return (
      <PageMessage
        message="已過期的追蹤不能修改"
        backTo={`/watches/${watch.public_id}`}
        backLabel="回追蹤詳情"
      />
    );
  }
  return <WatchForm original={watch} />;
}

export function WatchFormPage({ mode }: { mode: "create" | "edit" }) {
  return (
    <>
      <PageHeader title={mode === "create" ? "新增追蹤" : "編輯追蹤"} />
      <PageBody width="narrow">{mode === "create" ? <WatchForm /> : <EditWatch />}</PageBody>
    </>
  );
}
