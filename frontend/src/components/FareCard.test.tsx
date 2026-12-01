import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FareCard } from "./FareCard";

const base = {
  label: "台北桃園 TPE → 東京成田 NRT",
  tripType: "來回" as const,
  origin: { code: "TPE", name: "台北桃園" },
  destination: { code: "NRT", name: "東京成田" },
  meta: [{ term: "目標價", value: "NT$ 9,500" }],
  priceLabel: "目前最低價",
  targetPrice: 9500,
};

describe("FareCard", () => {
  it("低於目標價時顯示價格和已低於目標價", () => {
    render(<FareCard {...base} price={9000} />);
    expect(screen.getByText("NT$ 9,000")).toBeInTheDocument();
    expect(screen.getByText("已低於目標價")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: base.label })).toBeInTheDocument();
  });

  it("沒有價格時顯示尚無價格，不顯示已低於目標價", () => {
    render(<FareCard {...base} price={null} />);
    expect(screen.getByText("尚無價格")).toBeInTheDocument();
    expect(screen.queryByText("已低於目標價")).not.toBeInTheDocument();
  });

  it("高於目標價時不顯示已低於目標價", () => {
    render(<FareCard {...base} price={9600} />);
    expect(screen.getByText("NT$ 9,600")).toBeInTheDocument();
    expect(screen.queryByText("已低於目標價")).not.toBeInTheDocument();
  });

  it("查不到機場名時只顯示代碼", () => {
    render(<FareCard {...base} destination={{ code: "NRT", name: null }} price={9000} />);
    expect(screen.getByText("台北桃園")).toBeInTheDocument();
    expect(screen.getByText("NRT")).toBeInTheDocument();
  });
});
