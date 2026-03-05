import { useEffect, useState } from "react";

export function useDatabase() {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    try {
      if (typeof localStorage !== "undefined") {
        const key = "pokemon_portfolio_web_db_v1";
        if (!localStorage.getItem(key)) {
          localStorage.setItem(
            key,
            JSON.stringify({ cards: [], holdings: [], prices: [] })
          );
        }
      }
      setSuccess(true);
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
    }
  }, []);

  return { success, error };
}
