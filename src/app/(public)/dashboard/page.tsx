import type { Metadata } from "next";
import DashboardPageClient from "./page-client";

export const metadata: Metadata = {
  title: "Live Dashboard | FIRST LEGO League",
  description: "Real-time sensor data and experiment monitoring from the Billistic Beaniez FLL Innovation Project.",
  alternates: { canonical: "https://www.billisticbeaniez.com/dashboard" },
};

export default function DashboardPage() {
  return <DashboardPageClient />;
}
