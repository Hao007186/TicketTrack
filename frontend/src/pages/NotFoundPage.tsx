import { Link } from "react-router";

import { Wordmark } from "../components/Wordmark";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md px-4 pt-24 pb-20 text-center">
      <Link to="/" className="inline-block rounded-sm">
        <Wordmark />
      </Link>
      <h1 className="mt-12 font-display text-2xl font-medium tracking-[0.12em]">找不到這個頁面</h1>
      <div aria-hidden="true" className="mx-auto mt-5 h-px w-14 bg-gold" />
      <Link to="/" className="mt-6 inline-block text-sm text-hit underline underline-offset-4">
        回首頁
      </Link>
    </div>
  );
}
