import { Outlet } from "react-router";

import { useAuth } from "../auth/context";
import { NavBar } from "./NavBar";

function DemoBanner() {
  return (
    <div className="bg-night-2 px-4 py-2 text-center text-sm tracking-[0.06em] text-gold-soft">
      你正在使用示範帳號，資料為唯讀
    </div>
  );
}

// 各頁自己用 PageHeader＋PageBody 排版，這裡不限制寬度
export function Layout() {
  const { isDemo } = useAuth();
  return (
    <div className="min-h-screen">
      {isDemo && <DemoBanner />}
      <NavBar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
