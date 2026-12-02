"use client";

import { useEffect } from "react";
import { setPartnerActivity } from "@/app/play/actions";
import { isDemoMode } from "@/lib/supabase";

export const ACTIVITY_KEY = "taa-partner-activity";
export function chooseActivity(on: boolean) {
  localStorage.setItem(ACTIVITY_KEY, on ? "yes" : "no");
  window.dispatchEvent(new Event("partner-activity"));
}

export default function PartnerActivity() {
  useEffect(() => {
    if (isDemoMode) return;
    const refresh = () => {
      if (localStorage.getItem(ACTIVITY_KEY) === "yes" && document.visibilityState === "visible") {
        void setPartnerActivity(true).catch(() => {});
      }
    };
    const change = () => {
      if (localStorage.getItem(ACTIVITY_KEY) === "yes") refresh();
      else void setPartnerActivity(false).catch(() => {});
    };
    refresh();
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener("partner-activity", change);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("partner-activity",change);
      document.removeEventListener("visibilitychange",refresh);
    };
  }, []);
  return null;
}
