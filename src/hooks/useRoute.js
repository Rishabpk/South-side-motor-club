import { useEffect, useState } from "react";

// "#/garage" -> "garage", "#/admin" -> "admin", anything else (including "#events") -> "" (home).
const read = () => window.location.hash.match(/^#\/([\w-]*)/)?.[1] ?? "";

export function useRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
