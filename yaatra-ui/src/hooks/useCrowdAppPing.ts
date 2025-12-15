import { useEffect } from "react";
import { getUserLocation } from "./useLocation";

export function useCrowdAppPing() {
  useEffect(() => {
    async function ping() {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const loc = await getUserLocation();

        await fetch("/api/crowd/app-ping", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            latitude: loc.lat,
            longitude: loc.lng,
          }),
        });
      } catch (err) {
        console.warn("Crowd app ping failed:", err);
      }
    }

    ping();
  }, []);
}
