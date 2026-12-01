import { useState } from "react";
import { Link, NavLink } from "react-router";

import { useAuth } from "../auth/context";
import { NotificationBell } from "./NotificationBell";
import { focusDark } from "./ui";
import { Wordmark } from "./Wordmark";

const navItem = `rounded-sm px-3 py-2 text-sm tracking-[0.08em] ${focusDark}`;

function navClass({ isActive }: { isActive: boolean }) {
  return `${navItem} ${isActive ? "text-on-night" : "text-on-night-muted hover:text-on-night"}`;
}

const menuItem = `block w-full px-4 py-2.5 text-left text-sm tracking-[0.06em] text-on-night hover:bg-night ${focusDark}`;

function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const name = user?.display_name || user?.email || "";
  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        className={`${navItem} max-w-[16rem] truncate text-on-night-muted hover:text-on-night`}
        onClick={() => setOpen((v) => !v)}
      >
        {name}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-40 border border-night bg-night-2 py-1"
        >
          <Link role="menuitem" to="/settings" className={menuItem} onClick={() => setOpen(false)}>
            設定
          </Link>
          <button
            role="menuitem"
            type="button"
            className={menuItem}
            onClick={() => {
              setOpen(false);
              void logout();
            }}
          >
            登出
          </button>
        </div>
      )}
    </div>
  );
}

export function NavBar() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <header className="border-b border-night-2 bg-night">
      <div className="mx-auto flex max-w-[1100px] items-center gap-6 px-4 py-4 sm:px-6">
        <Link to="/watches" className={`rounded-sm ${focusDark}`}>
          <Wordmark onDark />
        </Link>
        <nav className="hidden md:flex">
          <NavLink to="/watches" end className={navClass}>
            我的追蹤
          </NavLink>
          {user?.role === "admin" && (
            <NavLink to="/admin" className={navClass}>
              後台
            </NavLink>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <NotificationBell />
          <div className="hidden md:block">
            <UserMenu />
          </div>
          <button
            type="button"
            className={`${navItem} text-on-night-muted hover:text-on-night md:hidden`}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            選單
          </button>
        </div>
      </div>
      {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} />}
    </header>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const { user, logout } = useAuth();
  return (
    <nav className="flex flex-col border-t border-night-2 bg-night px-4 py-2 md:hidden">
      <NavLink to="/watches" end className={navClass} onClick={onClose}>
        我的追蹤
      </NavLink>
      {user?.role === "admin" && (
        <NavLink to="/admin" className={navClass} onClick={onClose}>
          後台
        </NavLink>
      )}
      <NavLink to="/settings" className={navClass} onClick={onClose}>
        設定
      </NavLink>
      <button
        type="button"
        className={`${navItem} text-left text-on-night-muted hover:text-on-night`}
        onClick={() => {
          onClose();
          void logout();
        }}
      >
        登出
      </button>
    </nav>
  );
}
