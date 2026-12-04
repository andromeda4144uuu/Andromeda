import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { AdminLogin } from "@/components/AdminLogin";
import { readSession } from "@/lib/admin-session";
import { gateViewer } from "@/lib/content-viewer";

export const metadata: Metadata = {
  title: "Вход",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const instant = false;

async function AdminGate() {
  await connection();
  const gate = await gateViewer(await headers(), "login");
  if (!gate.ok) {
    return <p className="admin-gate-denied">Нужен вход</p>;
  }
  if (await readSession()) redirect("/");
  return <AdminLogin />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminGate />
    </Suspense>
  );
}
