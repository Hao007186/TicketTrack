import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";

import type { PricePoint } from "../api/queries";
import { formatDateTime, formatPrice, todayInTaipei } from "../lib/format";

const HEIGHT = 320;

// Recharts 需要色碼，要和 index.css 的 @theme token 保持一致
const C = {
  night: "#2b2724",
  hit: "#7a5a26",
  gold: "#b59a6d",
  rule: "#d8d3cb",
  muted: "#6b635b",
};
const TICK = { fontSize: 12, fill: C.muted };

function dayLabel(iso: string): string {
  // 依台灣時間取日期，顯示成 10/22
  const [, m, d] = todayInTaipei(new Date(iso)).split("-");
  return `${Number(m)}/${Number(d)}`;
}

function ChartTooltip({ active, payload }: TooltipContentProps<number, string>) {
  const point = payload?.[0]?.payload as PricePoint | undefined;
  if (!active || !point) return null;
  return (
    <div className="rounded-[2px] border border-rule bg-surface px-3.5 py-2.5 text-sm">
      <p className="font-latin text-lg font-semibold tabular-nums lining-nums">
        {formatPrice(point.price)}
      </p>
      {point.airline_iata && <p className="text-muted">航空公司 {point.airline_iata}</p>}
      <p className="text-muted">{formatDateTime(point.observed_at)} 查價</p>
    </div>
  );
}

export function PriceChart({
  points,
  targetPrice,
  typicalLow,
  typicalHigh,
}: {
  points: PricePoint[];
  targetPrice: number;
  typicalLow: number | null;
  typicalHigh: number | null;
}) {
  if (points.length === 0) {
    return (
      <div
        className="grid place-items-center rounded-[2px] border border-dashed border-rule px-4 text-center text-sm tracking-[0.04em] text-muted"
        style={{ height: HEIGHT }}
      >
        每天查價一次，第一筆價格出來後就會顯示
      </div>
    );
  }

  // Y 軸要包含目標價和典型區間，否則參考線會畫在圖外
  const values = [...points.map((p) => p.price), targetPrice];
  if (typicalLow !== null) values.push(typicalLow);
  if (typicalHigh !== null) values.push(typicalHigh);
  const min = Math.floor((Math.min(...values) * 0.95) / 100) * 100;
  const max = Math.ceil((Math.max(...values) * 1.05) / 100) * 100;

  return (
    <ResponsiveContainer
      width="100%"
      height={HEIGHT}
      initialDimension={{ width: 800, height: HEIGHT }}
    >
      <LineChart data={points} margin={{ top: 10, right: 20, bottom: 0, left: 10 }}>
        <CartesianGrid stroke={C.rule} vertical={false} />
        {typicalLow !== null && typicalHigh !== null && (
          <ReferenceArea y1={typicalLow} y2={typicalHigh} fill={C.gold} fillOpacity={0.12} />
        )}
        <ReferenceLine
          y={targetPrice}
          stroke={C.hit}
          strokeDasharray="6 4"
          label={{ value: "目標價", position: "insideTopRight", fill: C.hit, fontSize: 12 }}
        />
        <XAxis
          dataKey="observed_at"
          tickFormatter={dayLabel}
          tick={TICK}
          stroke={C.rule}
          tickLine={false}
        />
        <YAxis
          domain={[min, max]}
          tickFormatter={(v: number) => formatPrice(v)}
          tick={TICK}
          stroke={C.rule}
          tickLine={false}
          axisLine={false}
          width={90}
        />
        <Tooltip content={ChartTooltip} />
        <Line
          type="monotone"
          dataKey="price"
          stroke={C.night}
          strokeWidth={2}
          dot={{ r: 3, fill: C.night, strokeWidth: 0 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
