"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function RefreshButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => router.refresh())}
      className="rounded-xl bg-white/15 px-8 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/25 disabled:cursor-wait disabled:opacity-60"
    >
      {isPending ? "Loading…" : "Another City"}
    </button>
  );
}
