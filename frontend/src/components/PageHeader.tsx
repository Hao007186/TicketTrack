import type { ReactNode } from "react";

/** 登入後頁面的深色頁首帶狀區：標題、副標、右側按鈕，下方可放分頁。 */
export function PageHeader({
  title,
  subtitle,
  actions,
  children,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="bg-night text-on-night">
      <div className="mx-auto max-w-[1100px] px-4 pt-10 pb-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-medium tracking-[0.12em] break-words sm:text-[32px]">
              {title}
            </h1>
            {subtitle && (
              <div className="mt-2.5 text-[13px] tracking-[0.08em] text-on-night-muted">
                {subtitle}
              </div>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </div>
  );
}

/** 頁首下方的內容區。narrow 用在表單、通知、設定。 */
export function PageBody({
  children,
  width = "default",
}: {
  children: ReactNode;
  width?: "default" | "narrow";
}) {
  const max = width === "narrow" ? "max-w-3xl" : "max-w-[1100px]";
  return <div className={`mx-auto ${max} px-4 py-8 sm:px-6`}>{children}</div>;
}
