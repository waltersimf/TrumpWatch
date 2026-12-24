import type { DashboardData } from "@shared/data";
import { useCallback, useEffect, useState } from "react";

const REFRESH_INTERVAL_MS = 10 * 60 * 1000;

export function useDashboardData() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}data.json`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setData(await response.json());
      setFailed(false);
    } catch (error) {
      console.error("[Dashboard] Load failed", error);
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [load]);

  return { data, failed, reload: load };
}
