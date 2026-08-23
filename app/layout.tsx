import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "WAW Smart Commerce",
  description: "Wholesale commerce platform",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
