import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { AppProvider } from "@/lib/context";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { UserAuthModal } from "@/components/UserAuthModal";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";

export const metadata: Metadata = {
  title: "InsightAI – AI Business Intelligence & Data Analytics Platform",
  description: "Upload raw data and receive AI-powered analytics, visualizations, chat, AutoML models, and automated PDF reports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className="dark">
        <body className="bg-slate-950 bg-ambient-grid text-slate-100 flex h-screen overflow-hidden">
          <ConvexClientProvider>
            <AppProvider>
              <Sidebar />
              <div className="flex-1 flex flex-col min-w-0">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                  {children}
                </main>
              </div>
              <UserAuthModal />
            </AppProvider>
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
