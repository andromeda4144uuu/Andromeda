import type { ReactNode } from "react";
import { AdminBar } from "@/components/AdminBar";
import { SiteProvider } from "@/components/site-context";
import { readPublished } from "@/lib/site-store";

export async function SiteShell({ children }: { children: ReactNode }) {
  const published = await readPublished();

  return (
    <SiteProvider published={published}>
      {children}
      <AdminBar />
    </SiteProvider>
  );
}
