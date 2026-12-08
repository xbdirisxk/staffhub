import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";

import { Providers } from "./providers";

// next/font downloads Inter when the app is built and serves it from our own
// address, so the browser never calls Google.
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "Primeway StaffHub",
    template: "%s | Primeway StaffHub",
  },
  description: "Staff recruitment and compliance",
  // An internal staff system: search engines must not list any page.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={cn("font-sans", inter.variable)}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
