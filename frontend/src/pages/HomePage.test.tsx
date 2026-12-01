import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderApp } from "../test/render";

describe("首頁", () => {
  it("說明價格的更新時間", async () => {
    renderApp("/", { user: null });
    expect(await screen.findByText("價格每天早上 8 點更新")).toBeInTheDocument();
  });

  it("正式版不提供示範帳號入口，改成註冊和登入", async () => {
    renderApp("/", { user: null });
    expect(await screen.findByText("價格每天早上 8 點更新")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "以示範帳號瀏覽" })).not.toBeInTheDocument();
    expect(screen.queryByText(/示範帳號/)).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "註冊帳號" })).toHaveLength(1);
  });
});
