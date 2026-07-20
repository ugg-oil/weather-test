"use client";

import { parseWeatherError } from "@/lib/weather";

type Props = {
  error: Error & { digest?: string };
  unstable_retry: () => void;
};

function getErrorContent(error: Error) {
  const parsed = parseWeatherError(error);

  if (parsed.kind === "network") {
    return {
      title: "网络连接失败",
      description: parsed.message,
      hint: "请确认已连接互联网，或稍后再试。",
      emoji: "📡",
    };
  }

  if (parsed.kind === "config") {
    return {
      title: "配置错误",
      description: parsed.message,
      hint: undefined,
      emoji: "⚙️",
    };
  }

  if (parsed.kind === "api") {
    return {
      title: "服务暂时不可用",
      description: parsed.message,
      hint: undefined,
      emoji: "⚠️",
    };
  }

  return {
    title: "加载失败",
    description: "无法获取天气数据，请稍后重试。",
    hint: undefined,
    emoji: "⚠️",
  };
}

export default function Error({ error, unstable_retry }: Props) {
  const { title, description, hint, emoji } = getErrorContent(error);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 px-6">
      <div className="pointer-events-none absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-sky-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-[32rem] w-[32rem] rounded-full bg-indigo-500/15 blur-3xl" />

      <div className="relative max-w-lg rounded-3xl bg-white/10 p-10 text-center text-white shadow-2xl backdrop-blur-md">
        <p className="text-5xl" aria-hidden>
          {emoji}
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-3 text-base text-white/80">{description}</p>
        {hint ? (
          <p className="mt-2 text-sm text-white/50">{hint}</p>
        ) : null}
        <button
          type="button"
          onClick={() => unstable_retry()}
          className="mt-8 rounded-xl bg-white/15 px-8 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/25"
        >
          重试
        </button>
      </div>
    </div>
  );
}
