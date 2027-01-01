"use client";

import { useEffect } from "react";

export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const bp = process.env.NEXT_PUBLIC_BASE_PATH || "";
    navigator.serviceWorker.register(`${bp}/sw.js`, { scope: `${bp}/` }).catch(() => {});
  }, []);
  return null;
}
