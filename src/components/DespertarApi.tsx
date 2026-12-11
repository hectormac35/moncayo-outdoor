"use client";

import { useEffect } from "react";

/** Pide al servidor que despierte la API (una vez por visita), sin esperar la respuesta. */
export function DespertarApi() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem("moncayo-api-despierta")) return;
      sessionStorage.setItem("moncayo-api-despierta", "1");
    } catch {
      // Sin sessionStorage se despierta igualmente.
    }
    fetch("/api/despertar", { method: "POST", keepalive: true }).catch(() => {});
  }, []);
  return null;
}
