import { Link } from "react-router";

/** 整頁的提示（找不到、不能修改…），附一個返回連結。 */
export function PageMessage({
  message,
  backTo = "/watches",
  backLabel = "回我的追蹤",
}: {
  message: string;
  backTo?: string;
  backLabel?: string;
}) {
  return (
    <div className="px-4 py-20 text-center">
      <p className="font-display text-lg tracking-[0.08em] text-night">{message}</p>
      <Link to={backTo} className="mt-5 inline-block text-sm text-hit underline underline-offset-4">
        {backLabel}
      </Link>
    </div>
  );
}

export const WATCH_MISSING = "找不到這個追蹤，可能已被刪除";
