"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { portfolioCategories } from "@/lib/portfolio-categories";

const routes = ["/", "/about", ...portfolioCategories.map((category) => `/portfolio/${category.slug}`)];

export function RoutePrefetch() {
  const router = useRouter();

  useEffect(() => {
    const run = () => {
      for (const href of routes) router.prefetch(href);
    };
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(run, { timeout: 1200 });
      return () => cancelIdleCallback(id);
    }
    const id = window.setTimeout(run, 400);
    return () => window.clearTimeout(id);
  }, [router]);

  return null;
}
