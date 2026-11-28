
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HealthTrack | Symptom Tracker",
  description: "Track symptoms and monitor your health history.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
