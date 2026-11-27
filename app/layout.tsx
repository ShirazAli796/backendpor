import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Poppins } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: {
    default:
      "Integration Portal — API Orchestration, Webhooks & Access Control",
    template: "%s | Integration Portal",
  },
  description:
    "Centralized developer portal for managing API endpoints, client webhooks, cron job schedules, scoped credentials, and real-time integration health.",
  applicationName: "Integration Portal",
  keywords: [
    "Integration Portal",
    "API Gateway",
    "Webhooks",
    "Cron Jobs",
    "Developer Console",
    "API Monitoring",
  ],
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn(`${poppins.className}`)}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
