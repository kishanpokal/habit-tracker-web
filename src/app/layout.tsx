import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import ThemeProvider from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/Toast";
import { SITE_META } from "@/content/site";

const bricolageDisplay = localFont({
  src: [
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "200 800", style: "normal" },
    { path: "./fonts/bricolage-grotesque-latin-ext.woff2", weight: "200 800", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
});

const hankenSans = localFont({
  src: [
    { path: "./fonts/hanken-grotesk-latin.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/hanken-grotesk-latin-ext.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});

const sourceSerif = localFont({
  src: [
    { path: "./fonts/source-serif-4-latin.woff2", weight: "200 900", style: "normal" },
    { path: "./fonts/source-serif-4-italic-latin.woff2", weight: "200 900", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-mono",
  display: "swap",
  weight: "100 800",
});

const courierPrime = localFont({
  src: [
    { path: "./fonts/courier-prime-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/courier-prime-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-typewriter",
  display: "swap",
});

const caveat = localFont({
  src: "./fonts/caveat-latin-wght-normal.woff2",
  variable: "--font-handwriting",
  display: "swap",
  weight: "400 700",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EEF3F8" },
    { media: "(prefers-color-scheme: dark)", color: "#0E121E" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_META.url),
  title: {
    default: SITE_META.title,
    template: "%s | Ritualis",
  },
  description: SITE_META.description,
  keywords: [
    "Ritualis",
    "habit tracker",
    "daily routine app",
    "streak shield",
    "pomodoro habit tracker",
    "numeric habit stepper",
    "abstinence habit counter",
    "daily journal app",
    "personal growth analytics",
  ],
  authors: [{ name: "Kishan Pokal" }],
  creator: "Ritualis",
  publisher: "Ritualis",
  applicationName: "Ritualis",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/icon.svg",
    apple: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: SITE_META.title,
    description: SITE_META.description,
    url: SITE_META.url,
    siteName: "Ritualis",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_META.title,
    description: SITE_META.description,
  },
  manifest: "/manifest.json",
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Ritualis",
    alternateName: ["Ritualis Daily Habit Studio"],
    applicationCategory: "LifestyleApplication",
    applicationSubCategory: "Productivity & Habit Tracking",
    operatingSystem: "Web, iOS PWA, Android PWA",
    url: SITE_META.url,
    description: SITE_META.description,
    featureList: [
      "Boolean, Numeric stepper, and Abstinence habit engines",
      "Two weekly Streak Shields for busy days",
      "Today list, 7-day interactive grid, and full month ledger",
      "Built-in Pomodoro focus studio tied to habits",
      "Codex ruled journal with prompts and Zen reading mode",
      "Studio Telemetry with 13 charts, CSV export, and PDF report",
      "20 curated habit templates and 75 progression badges",
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${bricolageDisplay.variable} ${hankenSans.variable} ${sourceSerif.variable} ${jetbrainsMono.variable} ${courierPrime.variable} ${caveat.variable} font-sans antialiased overflow-x-hidden`}
      >
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>{children}</AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
