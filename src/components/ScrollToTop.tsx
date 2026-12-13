"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Resets window scroll to top on route navigation. */
export function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
