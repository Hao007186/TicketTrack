import { useState } from "react";
import { Link, Navigate } from "react-router";

import { ApiError, errorMessage } from "../api/errors";
import { useAuth } from "../auth/context";
import { FareCard } from "../components/FareCard";
import { StatusBadge } from "../components/StatusBadge";
import { buttonOnDark, buttonPrimary, focusDark } from "../components/ui";
import { Wordmark } from "../components/Wordmark";

const FEATURES = [
  {
    title: "每天查價",
    body: "每天早上查一次你追蹤的航線，建立追蹤時也會立刻查一次。",
  },
  {
    title: "到價就通知",
    body: "跌破目標價、低於典型價格或創下新低時，寄 Email 並放進站內通知。",
  },
  {
    title: "價格走勢",
    body: "看這段時間的價格變化和典型價格區間，判斷現在是不是下手的好時機。",
  },
];

/** 首頁示範用的追蹤卡，固定內容、不打 API */
function SampleFare() {
  return (
    <FareCard
      label="範例：台北桃園 TPE → 東京成田 NRT"
      tripType="來回"
      status={<StatusBadge status="active" />}
      origin={{ code: "TPE", name: "台北桃園" }}
      destination={{ code: "NRT", name: "東京成田" }}
      meta={[
        { term: "去程", value: "3 月 14 日" },
        { term: "回程", value: "3 月 19 日" },
        { term: "目標價", value: "NT$ 9,000" },
      ]}
      priceLabel="今天最低價"
      price={8420}
      targetPrice={9000}
    />
  );
}

export function HomePage() {
  const { user, loginDemo } = useAuth();
  const [demoError, setDemoError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/watches" replace />;

  async function startDemo() {
    setDemoError(null);
    setLoading(true);
    try {
      await loginDemo();
    } catch (err) {
      setDemoError(
        err instanceof ApiError && err.status === 503 ? "示範帳號暫時無法使用" : errorMessage(err),
      );
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-pearl">
      <section
        data-hero
        className="relative isolate flex min-h-[520px] flex-col overflow-hidden bg-night text-on-night sm:min-h-[600px]"
      >
        {/* 裝飾用照片，沒載入時仍是 night 底色；來源見 public/images/CREDITS.md */}
        <picture>
          <source media="(max-width: 760px)" srcSet="/images/hero-900.webp" />
          <img
            src="/images/hero-2000.webp"
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_55%]"
          />
        </picture>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(43,39,36,.6)_0%,rgba(43,39,36,.35)_45%,rgba(43,39,36,.88)_100%)]"
        />
        <header className="relative z-10 mx-auto flex w-full max-w-[1100px] items-center justify-between px-4 py-5 sm:px-6">
          <Link to="/" className={`rounded-sm ${focusDark}`}>
            <Wordmark onDark />
          </Link>
          <nav className="flex items-center gap-5">
            <Link
              to="/login"
              className={`rounded-sm text-sm tracking-[0.08em] text-on-night-muted hover:text-on-night ${focusDark}`}
            >
              登入
            </Link>
            <Link to="/register" className={`${buttonOnDark} px-5 py-2 text-[13px]`}>
              註冊
            </Link>
          </nav>
        </header>

        <div className="relative z-10 mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-4 pt-10 pb-20 text-center">
          <h1 className="font-display text-[32px] leading-[1.45] font-medium tracking-[0.08em] sm:text-5xl sm:tracking-[0.12em]">
            在對的價格，
            <br />
            啟程
          </h1>
          <div aria-hidden="true" className="mx-auto my-8 h-px w-14 bg-gold" />
          <p className="leading-loose font-light tracking-[0.06em] text-on-night/85">
            設定航線、日期和你願意付的價格。
            <br />
            價格跌到目標以下，就寄信給你。
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              className={`${buttonPrimary} px-8 py-3 ${focusDark}`}
              onClick={startDemo}
              disabled={loading}
            >
              以示範帳號瀏覽
            </button>
            <Link to="/register" className={`${buttonOnDark} px-8 py-3`}>
              註冊帳號
            </Link>
          </div>
          <div className="mt-5 space-y-1 text-xs tracking-[0.06em] text-on-night-muted">
            <p>價格每天早上 8 點更新</p>
            <p>不用註冊，直接看有價格資料的追蹤和通知</p>
          </div>
          {demoError && (
            <p role="alert" className="mt-4 text-sm text-gold-soft">
              {demoError}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto grid max-w-[1100px] items-center gap-10 px-4 pt-20 pb-8 sm:px-6 md:grid-cols-[1fr_1.25fr] md:gap-16 md:pt-24">
        <div>
          <h2 className="font-display text-[26px] leading-normal font-medium tracking-[0.1em] sm:text-3xl">
            每一段旅程，
            <br />
            都替你盯著價格
          </h2>
          <p className="mt-5 leading-loose text-muted">
            建立追蹤時會立刻查一次價格，之後每天自動更新。低於目標價、低於典型價格或創下新低，都會通知你。
          </p>
        </div>
        <SampleFare />
      </section>

      <section className="mx-auto grid max-w-[1100px] gap-10 px-4 pt-14 pb-24 sm:px-6 md:grid-cols-3 md:gap-8">
        {FEATURES.map((f) => (
          <div key={f.title} className="border-t border-gold pt-7">
            <h3 className="font-display text-lg font-medium tracking-[0.1em]">{f.title}</h3>
            <p className="mt-3 text-sm leading-loose text-muted">{f.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
