import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EarthSystem AI",
  description: "Weather, climate and Earth-system research intelligence",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
