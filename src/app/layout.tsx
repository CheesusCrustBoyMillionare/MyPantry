import type { Metadata, Viewport } from "next";
import { Nav } from "@/components/Nav";
import { ScanButton } from "@/components/ScanButton";
import { Toaster } from "@/components/Toaster";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "MyPantry", template: "%s · MyPantry" },
  description: "Scan your kitchen, see what you can cook, and shop for the dishes you like.",
  appleWebApp: { capable: true, title: "MyPantry", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#047857",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <main className="mx-auto w-full max-w-xl px-4 pt-6 pb-44">{children}</main>
        <ScanButton />
        <Toaster />
        <Nav />
      </body>
    </html>
  );
}
