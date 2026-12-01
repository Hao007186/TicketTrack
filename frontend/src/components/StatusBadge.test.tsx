import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatusBadge } from "./StatusBadge";

describe("StatusBadge", () => {
  it.each([
    ["active", "查價中"],
    ["queued", "排隊中"],
    ["paused", "已暫停"],
    ["expired", "已過期"],
  ] as const)("%s 狀態顯示文字「%s」", (status, text) => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(text)).toBeInTheDocument();
  });
});
