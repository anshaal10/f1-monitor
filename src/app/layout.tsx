import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "F1 Monitor — Real-Time Formula 1 Telemetry Dashboard",
  description:
    "Live F1 timing, telemetry, weather, and race control data. Follow every moment of an F1 weekend with race-engineer-grade data.",
  openGraph: {
    title: "F1 Monitor — Real-Time Formula 1 Telemetry Dashboard",
    description:
      "Live F1 timing, telemetry, weather, and race control data.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        {children}
      </body>
    </html>
  );
}
