import { useEffect, useState } from "react";
import { get, hasApi } from "../lib/api";

// Returns `fallback` until the sheet answers. `map` turns rows into data, or null to keep the fallback.
export function useApi(query, fallback, map) {
  const [data, setData] = useState(fallback);
  useEffect(() => {
    if (!hasApi) return;
    let live = true;
    get(query)
      .then((rows) => {
        const next = Array.isArray(rows) ? map(rows) : null;
        if (live && next) setData(next);
      })
      .catch(() => { if (live) setData((prev) => prev ?? []); }); // on failure, stop "loading"
    return () => { live = false; };
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps
  return data;
}
