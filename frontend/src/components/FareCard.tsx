import type { ReactNode } from "react";

import { formatPrice } from "../lib/format";
import { cardFramed } from "./ui";

type Place = { code: string; name: string | null };

export type FareCardProps = {
  /** 螢幕閱讀器用的航線全名，例如 routeLabel() 的結果 */
  label: string;
  tripType: "來回" | "單程";
  status?: ReactNode;
  origin: Place;
  destination: Place;
  /** 下排左邊的資訊，例如去程、回程、目標價 */
  meta: { term: string; value: string }[];
  priceLabel: string;
  price: number | null;
  targetPrice: number;
};

function Airport({ place, align }: { place: Place; align: "left" | "right" }) {
  return (
    <div className={align === "right" ? "text-right" : undefined}>
      <div className="font-latin text-4xl leading-none font-medium tracking-[0.06em] sm:text-[46px]">
        {place.code}
      </div>
      {place.name && (
        <div className="mt-1.5 text-xs tracking-[0.08em] text-muted">{place.name}</div>
      )}
    </div>
  );
}

/** 追蹤卡：航線、日期、目標價和目前最低價。列表頁和首頁示範共用，本身不含連結。 */
export function FareCard({
  label,
  tripType,
  status,
  origin,
  destination,
  meta,
  priceLabel,
  price,
  targetPrice,
}: FareCardProps) {
  const hit = price !== null && price <= targetPrice;
  return (
    <article className={`${cardFramed} px-6 py-7 sm:px-9`}>
      <h2 className="sr-only">{label}</h2>
      <div className="flex items-center justify-between gap-4 text-[13px] tracking-[0.06em] text-muted">
        <span>{tripType}</span>
        {status}
      </div>

      <div aria-hidden="true" className="mt-5 flex items-center gap-4 sm:gap-6">
        <Airport place={origin} align="left" />
        <div className="relative mb-5 h-px flex-1 bg-gold/70">
          <span className="absolute -top-[3px] -left-1 h-[7px] w-[7px] rounded-full border border-gold bg-surface" />
          <span className="absolute -top-[3px] -right-1 h-[7px] w-[7px] rounded-full border border-gold bg-surface" />
        </div>
        <Airport place={destination} align="right" />
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-t border-rule pt-5">
        <dl className="flex flex-wrap gap-x-7 gap-y-3 text-[13px]">
          {meta.map((m) => (
            <div key={m.term}>
              <dt className="text-xs tracking-[0.06em] text-muted">{m.term}</dt>
              <dd className="mt-1">{m.value}</dd>
            </div>
          ))}
        </dl>
        <div className="ml-auto text-right">
          <div className="text-xs tracking-[0.06em] text-muted">{priceLabel}</div>
          {price === null ? (
            <div className="mt-1 text-sm text-muted">尚無價格</div>
          ) : (
            <div
              className={`font-latin text-[34px] leading-tight font-semibold tabular-nums lining-nums sm:text-[38px] ${hit ? "text-hit" : ""}`}
            >
              {formatPrice(price)}
            </div>
          )}
          {hit && <div className="text-xs tracking-[0.06em] text-hit">已低於目標價</div>}
        </div>
      </div>
    </article>
  );
}
