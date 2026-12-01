import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ConfirmDialog } from "./ConfirmDialog";

describe("ConfirmDialog", () => {
  it("自己指定文字顏色，放在深色頁首裡也不會繼承淺色字", () => {
    // 詳情頁把對話框放在 PageHeader（text-on-night）裡，標題不能跟著變成淺色
    render(
      <div className="text-on-night">
        <ConfirmDialog
          open
          title="刪除追蹤"
          message="確定要刪除嗎？"
          confirmLabel="刪除"
          onConfirm={() => {}}
          onCancel={() => {}}
        />
      </div>,
    );
    expect(screen.getByRole("dialog")).toHaveClass("text-night");
  });
});
