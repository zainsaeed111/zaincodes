"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CHANNEL_NAME, STORAGE_KEY } from "@/lib/live-sync";

/** Keeps open public tabs synchronized in real time when the Admin panel saves updates. */
export function CmsLiveSync() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;

    let timer: number | null = null;
    const triggerRefresh = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        router.refresh();
      }, 60);
    };

    let channel: BroadcastChannel | null = null;
    try {
      if ("BroadcastChannel" in window) {
        channel = new BroadcastChannel(CHANNEL_NAME);
        channel.onmessage = () => triggerRefresh();
      }
    } catch {
      // BroadcastChannel unavailable.
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) triggerRefresh();
    };
    window.addEventListener("storage", onStorage);

    return () => {
      if (timer) window.clearTimeout(timer);
      channel?.close();
      window.removeEventListener("storage", onStorage);
    };
  }, [pathname, router]);

  return null;
}
